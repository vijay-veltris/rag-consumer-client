/* eslint-disable no-console */
import 'dotenv/config'
import { RAGClient } from '@pvbgs/rag-sdk'

// Environment variables loaded from .env file
const PINECONE_API_KEY = process.env.PINECONE_API_KEY
const PINECONE_INDEX = process.env.PINECONE_INDEX
const PINECONE_ENV = process.env.PINECONE_ENV
const PINECONE_NAMESPACE = process.env.PINECONE_NAMESPACE
const PINECONE_DIMENSION = Number(process.env.PINECONE_DIMENSION)
const PINECONE_METRIC = process.env.PINECONE_METRIC as 'cosine' | 'dotproduct' | 'euclidean'
const PINECONE_HOST = process.env.PINECONE_HOST
const PINECONE_CLOUD = process.env.PINECONE_CLOUD as 'aws' | 'gcp' | 'azure'

const OPENAI_API_KEY = process.env.OPENAI_API_KEY
const OPENAI_MODEL = process.env.OPENAI_MODEL
const OPENAI_EMBED_MODEL = process.env.OPENAI_EMBED_MODEL
const OPENAI_TEMPERATURE = Number(process.env.OPENAI_TEMPERATURE)
const OPENAI_MAX_TOKENS = Number(process.env.OPENAI_MAX_TOKENS)
const OPENAI_STREAM = process.env.OPENAI_STREAM === 'true'

async function main() {
	// Validate required environment variables
	if (!OPENAI_API_KEY) throw new Error('Missing OPENAI_API_KEY in .env file')
	if (!PINECONE_API_KEY) throw new Error('Missing PINECONE_API_KEY in .env file')
	if (!PINECONE_INDEX) throw new Error('Missing PINECONE_INDEX in .env file')
	if (!PINECONE_ENV) throw new Error('Missing PINECONE_ENV in .env file')
	if (!PINECONE_HOST) throw new Error('Missing PINECONE_HOST in .env file')
	if (!PINECONE_DIMENSION || isNaN(PINECONE_DIMENSION)) throw new Error('Missing or invalid PINECONE_DIMENSION in .env file')
	if (!PINECONE_METRIC) throw new Error('Missing PINECONE_METRIC in .env file')
	if (!PINECONE_CLOUD) throw new Error('Missing PINECONE_CLOUD in .env file')
	if (!OPENAI_MODEL) throw new Error('Missing OPENAI_MODEL in .env file')
	if (!OPENAI_EMBED_MODEL) throw new Error('Missing OPENAI_EMBED_MODEL in .env file')
	if (isNaN(OPENAI_TEMPERATURE)) throw new Error('Missing or invalid OPENAI_TEMPERATURE in .env file')
	if (isNaN(OPENAI_MAX_TOKENS)) throw new Error('Missing or invalid OPENAI_MAX_TOKENS in .env file')

	const client = new RAGClient({
		vectorDb: {
			type: 'pinecone',
			apiKey: PINECONE_API_KEY,
			indexName: PINECONE_INDEX,
			environment: PINECONE_ENV,
			namespace: PINECONE_NAMESPACE,
			dimension: PINECONE_DIMENSION,
			metric: PINECONE_METRIC,
			host: PINECONE_HOST,
			cloud: PINECONE_CLOUD
		},
		aiProvider: {
			type: 'openai',
			apiKey: OPENAI_API_KEY,
			model: OPENAI_MODEL,
			embedModel: OPENAI_EMBED_MODEL,
			stream: OPENAI_STREAM,
			temperature: OPENAI_TEMPERATURE,
			maxTokens: OPENAI_MAX_TOKENS
		},
		options: {
			defaultCollection: 'abcd',
			chunking: {
				maxTokens: 256,
				overlap: 20
			},
			eventHooks: {
				onDocumentEmbedded: ({ sourceId, collectionId }) => {
					console.log(`[hook] onDocumentEmbedded sourceId=${sourceId} collectionId=${collectionId}`)
				},
				onChatRequested: ({ query, collectionId }) => {
					console.log(`[hook] onChatRequested query="${query}" collectionId=${collectionId}`)
				},
				onRetrievalComplete: ({ retrievedCount }) => {
					console.log(`[hook] onRetrievalComplete retrievedCount=${retrievedCount}`)
				}
			}
		}
	})

	const targetCollection = 'abcd'
	const existing = await client.listCollections()
	const found = existing.find(c => c.id === targetCollection || c.name === targetCollection)
	if (!found) {
		await client.createCollection({ name: targetCollection })
	}
	client.selectCollection(targetCollection)

	await client.updateSystemPrompt(
		[
			'You are a precise assistant.',
			'Answer strictly using ONLY the context provided.',
			'If the answer IS present in the context, provide it directly and succinctly.',
			'If the answer is NOT present, respond exactly with: I am not sure.',
			'=== CONTEXT START ===',
			'{{CONTEXT}}',
			'=== CONTEXT END ==='
		].join('\n'),
		targetCollection
	)
	console.log('Updated system prompt.')

	const response = await client.chatManager.chatWithCollection({
		collectionId: targetCollection,
		query: 'what is job of vijay?',
		stream: false
	})
	if ('text' in response) {
		console.log('\nChat response:\n', response.text)
	}

	console.log('\nCollections:')
	console.log(await client.listCollections())

	console.log('\nSources in collection:')
	console.log(await client.documentManager.listSources(targetCollection))

	const currentPrompt = await client.getSystemPrompt(targetCollection)
	console.log('\nCurrent system prompt:', currentPrompt ?? '(default)')
}

main().catch(err => {
	console.error(err)
	process.exit(1)
})


