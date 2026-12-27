
// import "dotenv/config";
// import { PDFParse } from "pdf-parse";
// import fs from "fs/promises";
// import { groq } from "@ai-sdk/groq";
// import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
// import {model} from "./config/llm.js"
// import { google } from "@ai-sdk/google";
// import { generateText, embedMany } from "ai";
// import { Pinecone } from "@pinecone-database/pinecone";



// const pc = new Pinecone({
//     apiKey: process.env.PINECONE_API_KEY
// });


// const parse = new PDFParse({
//     data: await fs.readFile("./story.pdf")
// });

// // Step 1: Extract text
// const result = await parse.getText();

// // Step 2: Release PDF resources
// await parse.destroy();

// // Step 3: Print extracted text
// // console.log(result.text);

// // Step 4: Create text splitter
// const splitter = new RecursiveCharacterTextSplitter({
//     chunkSize: 500,
//     chunkOverlap: 0
// });

// // Step 5: Split text
// const texts = await splitter.splitText(result.text);

// // Step 6: Print chunks
// // console.log(texts);
// // console.log("Total chunks:", texts.length);


// const { text } = await generateText({
//     model,
//     prompt: "Explain RAG in 1 line."
// });

// console.log(text);



// // embeding 

// const { embeddings } = await embedMany({
//   model: google.textEmbeddingModel("gemini-embedding-001"),
//   values: texts
// });

// // console.log("Total embeddings:", embeddings.length);
// // console.log("Embedding dimensions:", embeddings[0].length);

// // console.log( "this is ",embeddings)




// // await pc.createIndex({
// //     name: "rag-index",
// //     dimension: 3072,
// //     metric: "cosine",
// //     spec: {
// //         serverless: {
// //             cloud: "aws",
// //             region: "us-east-1"
// //         }
// //     },
// //     waitUntilReady: true
// // });



// const index = pc.index({
//     name: "rag-index"
// });

// console.log("Index created successfully");












// import "dotenv/config";
// import { PDFParse } from "pdf-parse";
// import fs from "fs/promises";
// import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
// import { google } from "@ai-sdk/google";
// import { embedMany } from "ai";
// import { Pinecone } from "@pinecone-database/pinecone";


// // Step 1: Initialize Pinecone

// const pc = new Pinecone({
//     apiKey: process.env.PINECONE_API_KEY
// });


// // Step 2: Access existing index

// const index = pc.index({
//     name: "rag-index"
// });

// console.log("Pinecone index initialized");


// // Step 3: Load PDF

// const parse = new PDFParse({
//     data: await fs.readFile("./story.pdf")
// });


// // Step 4: Extract text

// const result = await parse.getText();

// await parse.destroy();

// console.log("PDF text extracted successfully");


// // Step 5: Create text splitter

// const splitter = new RecursiveCharacterTextSplitter({
//     chunkSize: 500,
//     chunkOverlap: 0
// });


// // Step 6: Split text into chunks

// const texts = await splitter.splitText(result.text);

// console.log("Total chunks:", texts.length);

// if (texts.length === 0) {
//     throw new Error("No text chunks found");
// }


// // Step 7: Generate embeddings

// const { embeddings } = await embedMany({
//     model: google.textEmbeddingModel("gemini-embedding-001"),
//     values: texts
// });

// console.log("Total embeddings:", embeddings.length);
// console.log("Embedding dimensions:", embeddings[0].length);


// // Step 8: Verify index dimensions

// const indexDetails = await pc.describeIndex("rag-index");

// if (indexDetails.dimension !== embeddings[0].length) {
//     throw new Error("Embedding and index dimensions do not match");
// }


// // Step 9: Convert embeddings into Pinecone format

// const vectors = texts.map((text, i) => ({
//     id: `story-${i}`,
//     values: embeddings[i],
//     metadata: {
//         text: text,
//         source: "story.pdf",
//         chunkIndex: i
//     }
// }));


// // Step 10: Store vectors in Pinecone

// const batchSize = 50;

// for (let i = 0; i < vectors.length; i += batchSize) {

//     const batch = vectors.slice(i, i + batchSize);

//     await index.upsert({
//         records: batch
//     });

//     console.log("Batch stored:", Math.floor(i / batchSize) + 1);
// }

// console.log("Embeddings stored successfully");
// console.log("Total vectors stored:", vectors.length);


// // Step 11: Check index statistics

// const stats = await index.describeIndexStats();

// console.log("Index statistics:", stats);











import "dotenv/config";
import { Pinecone } from "@pinecone-database/pinecone";
import { google } from "@ai-sdk/google";
import { embed, generateText } from "ai";
import { model } from "./config/llm.js";


// Step 1: Initialize Pinecone

const pc = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY
});


// Step 2: Access existing index

const index = pc.index({
    name: "rag-index"
});


// Step 3: User question

const question = "Who is the main character of the story?";

console.log("Question:", question);


// Step 4: Generate question embedding

const { embedding } = await embed({
    model: google.textEmbeddingModel("gemini-embedding-001"),
    value: question
});

console.log("Question embedding generated");


// Step 5: Search similar vectors in Pinecone

const searchResult = await index.query({
    vector: embedding,
    topK: 3,
    includeMetadata: true,
    includeValues: false
});


// Step 6: Extract original text

const context = searchResult.matches
    .map(match => match.metadata?.text)
    .filter(Boolean)
    .join("\n\n");

console.log("Retrieved Context:", context);


// Step 7: Generate final answer using LLM

const { text } = await generateText({
    model,

    system: `You are a helpful assistant.
    Answer the question using only the provided context.
    If the answer is not available in the context,
    say that the information is not available in the document.`,

    prompt: `
    Context:
    ${context}

    Question:
    ${question}
    `
});


// Step 8: Print final answer

console.log("\nFinal Answer:");
console.log(text);
