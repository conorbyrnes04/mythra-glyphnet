import { NextResponse } from 'next/server';
import { readFileSync } from 'fs';
import { join } from 'path';

export async function GET() {
  try {
    // Read the codex_enhanced.json file
    const filePath = join(process.cwd(), 'codex', 'codex_enhanced.json');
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


















