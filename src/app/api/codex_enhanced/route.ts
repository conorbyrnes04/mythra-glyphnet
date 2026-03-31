import { NextResponse } from 'next/server';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

function resolveCodexPath(): string {
  const inPublic = join(process.cwd(), 'public', 'codex', 'codex_enhanced.json');
  const atRepoRoot = join(process.cwd(), 'codex', 'codex_enhanced.json');
  if (existsSync(inPublic)) return inPublic;
  if (existsSync(atRepoRoot)) return atRepoRoot;
  throw new Error(
    `codex_enhanced.json not found at ${inPublic} or ${atRepoRoot}`
  );
}

export async function GET() {
  try {
    const filePath = resolveCodexPath();
    const fileContent = readFileSync(filePath, 'utf-8');
    const codexData = JSON.parse(fileContent);
    
    return NextResponse.json(codexData);
  } catch (error) {
    console.error('Error reading codex data:', error);
    return NextResponse.json(
      { error: 'Failed to load codex data' },
      { status: 500 }
    );
  }
}


















