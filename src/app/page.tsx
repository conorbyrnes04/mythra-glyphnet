import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 via-white to-zinc-100 flex items-center justify-center">
      <div className="text-center max-w-2xl mx-auto px-6">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Mythra Glyphnet
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Explore 170 archetypal symbols with glyphs, dream interpretation, and depth psychology
        </p>
        
        <div className="space-y-4">
          <div className="flex gap-4 justify-center">
            <Link 
              href="/demo" 
              className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              🚀 Try Demo
            </Link>
            <Link 
              href="/matrka" 
              className="inline-block bg-amber-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-amber-700 transition-colors"
            >
              ✨ MATRKA Explorer
            </Link>
          </div>
          
          <div className="text-sm text-gray-500">
            <p>• <strong>Demo:</strong> Grid view with SVG formats (fill format works best!)</p>
            <p>• <strong>MATRKA:</strong> Matrix explorer with 170 symbols & complete codex data</p>
            <p>• Beautiful dark theme with gold accents and archetypal glyphs</p>
            <p>• Dream interpretation, depth psychology, mythic roots & shadow work</p>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-gray-200">
          <p className="text-gray-500">
            Built with Next.js, React, and Tailwind CSS
          </p>
        </div>
      </div>
    </div>
  )
}
