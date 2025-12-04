// GitHub integration - push project to repository
import { Octokit } from '@octokit/rest';
import * as fs from 'fs';
import * as path from 'path';

let connectionSettings: any;

async function getAccessToken() {
  if (connectionSettings && connectionSettings.settings.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings.access_token;
  }
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=github',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  const accessToken = connectionSettings?.settings?.access_token || connectionSettings.settings?.oauth?.credentials?.access_token;

  if (!connectionSettings || !accessToken) {
    throw new Error('GitHub not connected');
  }
  return accessToken;
}

async function getGitHubClient() {
  const accessToken = await getAccessToken();
  return new Octokit({ auth: accessToken });
}

const REPO_NAME = 'mini-task-board';
const REPO_DESCRIPTION = 'Мини-доска дел - минималистичный таск-трекер с Supabase';

const IGNORE_PATTERNS = [
  'node_modules',
  '.git',
  '.cache',
  '.upm',
  '.config',
  'dist',
  '.replit',
  'replit.nix',
  '.breakpoints',
  'package-lock.json',
  '*.log',
  '.env',
  '.env.local',
  'generated-icon.png',
  'tsconfig.tsbuildinfo'
];

function shouldIgnore(filePath: string): boolean {
  const fileName = path.basename(filePath);
  const normalizedPath = filePath.replace(/\\/g, '/');
  
  for (const pattern of IGNORE_PATTERNS) {
    if (pattern.startsWith('*')) {
      const ext = pattern.slice(1);
      if (fileName.endsWith(ext)) return true;
    } else if (normalizedPath.includes(pattern) || fileName === pattern) {
      return true;
    }
  }
  return false;
}

function getAllFiles(dir: string, baseDir: string = dir): string[] {
  const files: string[] = [];
  
  try {
    const items = fs.readdirSync(dir);
    
    for (const item of items) {
      const fullPath = path.join(dir, item);
      const relativePath = path.relative(baseDir, fullPath);
      
      if (shouldIgnore(relativePath)) continue;
      
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        files.push(...getAllFiles(fullPath, baseDir));
      } else {
        files.push(relativePath);
      }
    }
  } catch (err) {
    console.error(`Error reading directory ${dir}:`, err);
  }
  
  return files;
}

async function main() {
  console.log('🚀 Подключаемся к GitHub...');
  
  const octokit = await getGitHubClient();
  
  // Get current user
  const { data: user } = await octokit.users.getAuthenticated();
  console.log(`✅ Авторизован как: ${user.login}`);
  
  // Check if repo exists
  let repoExists = false;
  try {
    await octokit.repos.get({
      owner: user.login,
      repo: REPO_NAME
    });
    repoExists = true;
    console.log(`📁 Репозиторий ${REPO_NAME} существует`);
  } catch {
    console.log(`📁 Создаём новый репозиторий: ${REPO_NAME}`);
    await octokit.repos.createForAuthenticatedUser({
      name: REPO_NAME,
      description: REPO_DESCRIPTION,
      private: false,
      auto_init: false
    });
    console.log('✅ Репозиторий создан');
  }
  
  // Check if main branch exists (repo has commits)
  let isEmptyRepo = false;
  let currentSha: string | undefined;
  let treeSha: string | undefined;
  
  try {
    const { data: ref } = await octokit.git.getRef({
      owner: user.login,
      repo: REPO_NAME,
      ref: 'heads/main'
    });
    currentSha = ref.object.sha;
    
    const { data: commit } = await octokit.git.getCommit({
      owner: user.login,
      repo: REPO_NAME,
      commit_sha: currentSha
    });
    treeSha = commit.tree.sha;
    console.log('📂 Репозиторий инициализирован');
  } catch {
    isEmptyRepo = true;
    console.log('📝 Репозиторий пустой, инициализируем...');
    
    // Initialize empty repo by creating README via Contents API
    const readmeContent = `# Мини-доска дел

Минималистичный таск-трекер с Supabase интеграцией.

## Функциональность

- Добавление задач
- Отметка выполненных
- Удаление задач
- Фильтрация и сортировка
- Тёмная тема

## Технологии

- React + TypeScript
- Tailwind CSS
- Supabase (PostgreSQL)
- Express.js
`;

    await octokit.repos.createOrUpdateFileContents({
      owner: user.login,
      repo: REPO_NAME,
      path: 'README.md',
      message: 'Initial commit: README',
      content: Buffer.from(readmeContent).toString('base64'),
      branch: 'main'
    });
    
    console.log('✅ README.md создан, репозиторий инициализирован');
    
    // Wait for GitHub to process
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Now get the ref
    const { data: ref } = await octokit.git.getRef({
      owner: user.login,
      repo: REPO_NAME,
      ref: 'heads/main'
    });
    currentSha = ref.object.sha;
    
    const { data: commit } = await octokit.git.getCommit({
      owner: user.login,
      repo: REPO_NAME,
      commit_sha: currentSha
    });
    treeSha = commit.tree.sha;
  }
  
  // Get all files
  const projectDir = process.cwd();
  const files = getAllFiles(projectDir);
  
  console.log(`📦 Найдено ${files.length} файлов для загрузки`);
  
  // Create blobs for all files
  console.log('📤 Загружаем файлы...');
  const treeItems: Array<{
    path: string;
    mode: '100644';
    type: 'blob';
    sha: string;
  }> = [];
  
  let uploadedCount = 0;
  for (const file of files) {
    const filePath = path.join(projectDir, file);
    
    try {
      const content = fs.readFileSync(filePath);
      
      const { data: blob } = await octokit.git.createBlob({
        owner: user.login,
        repo: REPO_NAME,
        content: content.toString('base64'),
        encoding: 'base64'
      });
      
      treeItems.push({
        path: file.replace(/\\/g, '/'),
        mode: '100644',
        type: 'blob',
        sha: blob.sha
      });
      
      uploadedCount++;
      process.stdout.write(`\r📤 Загружено ${uploadedCount}/${files.length} файлов`);
    } catch (err: any) {
      console.error(`\n❌ Ошибка загрузки ${file}:`, err.message);
    }
  }
  
  console.log(`\n✅ Загружено ${treeItems.length} файлов`);
  
  if (treeItems.length === 0) {
    console.error('❌ Нет файлов для коммита');
    return;
  }
  
  // Create tree
  console.log('🌳 Создаём дерево коммита...');
  const { data: tree } = await octokit.git.createTree({
    owner: user.login,
    repo: REPO_NAME,
    tree: treeItems,
    base_tree: treeSha
  });
  
  // Create commit
  console.log('💾 Создаём коммит...');
  const { data: newCommit } = await octokit.git.createCommit({
    owner: user.login,
    repo: REPO_NAME,
    message: 'Мини-доска дел: полный проект с Supabase',
    tree: tree.sha,
    parents: currentSha ? [currentSha] : []
  });
  
  // Update reference
  await octokit.git.updateRef({
    owner: user.login,
    repo: REPO_NAME,
    ref: 'heads/main',
    sha: newCommit.sha
  });
  
  console.log('');
  console.log('🎉 Готово!');
  console.log(`📎 Репозиторий: https://github.com/${user.login}/${REPO_NAME}`);
}

main().catch(err => {
  console.error('Ошибка:', err.message);
  process.exit(1);
});
