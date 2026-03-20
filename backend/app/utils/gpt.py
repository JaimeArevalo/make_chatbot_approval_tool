import os
from openai import OpenAI
from app.config import settings
def generate_embedding_for_question(question):

    client = OpenAI(api_key=settings.OPENAI_API_KEY)

    """Generate embedding vector for a question using OpenAI"""
    try:
        response = client.embeddings.create(
            input=question, model="text-embedding-ada-002"
        )
        return response.data[0].embedding
    except Exception as e:
        print(f"Error generating embedding: {e}")
        return None