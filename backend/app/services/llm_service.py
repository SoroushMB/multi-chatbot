import httpx
from typing import Optional
from sqlalchemy.orm import Session
from app.models.api_key import APIKey


class LLMService:
    def __init__(self, db: Session):
        self.db = db
    
    def get_api_key(self, provider: str) -> Optional[APIKey]:
        """Get the first available API key for a provider"""
        return self.db.query(APIKey).filter(APIKey.provider == provider).first()
    
    async def call_ollama(self, model: str, prompt: str, api_key: APIKey) -> str:
        """Call Ollama API"""
        base_url = api_key.base_url or "http://localhost:11434"
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                f"{base_url}/api/generate",
                json={
                    "model": model,
                    "prompt": prompt,
                    "stream": False
                }
            )
            response.raise_for_status()
            return response.json().get("response", "")
    
    async def call_openai(self, model: str, prompt: str, api_key: APIKey) -> str:
        """Call OpenAI API"""
        import openai
        client_kwargs = {"api_key": api_key.api_key}
        if api_key.base_url:
            client_kwargs["base_url"] = api_key.base_url
        client = openai.OpenAI(**client_kwargs)
        response = client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": prompt}]
        )
        return response.choices[0].message.content or ""
    
    async def call_claude(self, model: str, prompt: str, api_key: APIKey) -> str:
        """Call Claude (Anthropic) API"""
        import anthropic
        client = anthropic.Anthropic(api_key=api_key.api_key)
        message = client.messages.create(
            model=model,
            max_tokens=1024,
            messages=[{"role": "user", "content": prompt}]
        )
        return message.content[0].text
    
    async def call_openrouter(self, model: str, prompt: str, api_key: APIKey) -> str:
        """Call OpenRouter API"""
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                "https://openrouter.ai/api/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {api_key.api_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": model,
                    "messages": [{"role": "user", "content": prompt}]
                }
            )
            response.raise_for_status()
            return response.json()["choices"][0]["message"]["content"]
    
    async def call_gemini(self, model: str, prompt: str, api_key: APIKey) -> str:
        """Call Gemini API"""
        import google.generativeai as genai
        genai.configure(api_key=api_key.api_key)
        model_instance = genai.GenerativeModel(model)
        response = model_instance.generate_content(prompt)
        return response.text
    
    async def generate_response(self, provider: str, model: str, prompt: str) -> str:
        """Generate response from the specified LLM provider"""
        api_key = self.get_api_key(provider)
        if not api_key:
            raise ValueError(f"No API key found for provider: {provider}")
        
        if provider == "ollama":
            return await self.call_ollama(model, prompt, api_key)
        elif provider == "openai":
            return await self.call_openai(model, prompt, api_key)
        elif provider == "claude":
            return await self.call_claude(model, prompt, api_key)
        elif provider == "openrouter":
            return await self.call_openrouter(model, prompt, api_key)
        elif provider == "gemini":
            return await self.call_gemini(model, prompt, api_key)
        else:
            raise ValueError(f"Unsupported provider: {provider}")

