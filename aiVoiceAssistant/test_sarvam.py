import httpx
import asyncio

async def test():
    headers = {'API-Subscription-Key': 'sk_gmdukpwm_wZ7Xuw7azQiZ5Cr4VLviAwxp', 'Content-Type': 'application/json'}
    payload = {
        'inputs': ['Hello world'], 
        'target_language_code': 'en-IN', 
        'speaker': 'meera', 
        'pitch': 0, 
        'pace': 0.9, 
        'loudness': 1.0, 
        'speech_sample_rate': 24000, 
        'enable_preprocessing': True, 
        'model': 'bulbul:v3'
    }
    async with httpx.AsyncClient() as client:
        resp = await client.post('https://api.sarvam.ai/text-to-speech', json=payload, headers=headers)
        print(resp.status_code)
        print(resp.text)

asyncio.run(test())
