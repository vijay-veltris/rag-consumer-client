## Consumer client for @pvbgs/rag-sdk

### Setup

1. Install dependencies:
```bash
cd consumer-client
npm install
```

2. Copy `.env.example` to `.env` and fill in your API keys:
```bash
cp .env.example .env
```

3. Edit `.env` and add your API keys:
   - `OPENAI_API_KEY` - Your OpenAI API key (required)
   - `PINECONE_API_KEY` - Your Pinecone API key (required)
   - `PINECONE_HOST` - Your Pinecone host URL (required)

4. Run the application:
```bash
npm run dev
```

### Environment Variables

**Required:**
- `OPENAI_API_KEY` - OpenAI API key
- `PINECONE_API_KEY` - Pinecone API key
- `PINECONE_INDEX` - Pinecone index name
- `PINECONE_ENV` - Pinecone environment
- `PINECONE_HOST` - Pinecone host URL
- `PINECONE_DIMENSION` - Vector dimension
- `PINECONE_METRIC` - Distance metric (cosine, dotproduct, euclidean)
- `PINECONE_CLOUD` - Cloud provider (aws, gcp, azure)
- `OPENAI_MODEL` - OpenAI model name
- `OPENAI_EMBED_MODEL` - OpenAI embedding model name

**Optional with defaults:**
- `OPENAI_TEMPERATURE` (default: 0.2)
- `OPENAI_MAX_TOKENS` (default: 512)
- `OPENAI_STREAM` (default: false)
- `PINECONE_NAMESPACE` (default: default)


