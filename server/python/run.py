import sys
import os
import asyncio
from dotenv import load_dotenv

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from src import Bili2MindPipeline
from src.config import video_config

load_dotenv()

def parse_args():
    args = sys.argv[1:]
    urls = []
    concurrency = None
    index = 0
    while index < len(args):
        current = args[index]
        if current in ("-c", "--concurrency") and index + 1 < len(args):
            try:
                concurrency = int(args[index + 1])
            except ValueError:
                concurrency = None
            index += 2
            continue
        urls.append(current)
        index += 1
    if len(urls) == 1 and "," in urls[0]:
        urls = [item.strip() for item in urls[0].split(",") if item.strip()]
    return urls, concurrency

async def main():
    arg_urls, arg_concurrency = parse_args()
    urls = arg_urls or video_config.get_all_urls()
    if not urls:
        print("Error: No video URL provided.")
        print("Please set VIDEO_URL/VIDEO_URLS in .env or pass URLs as arguments.")
        sys.exit(1)

    concurrency = arg_concurrency or int(os.getenv("BATCH_CONCURRENCY", "3"))
    concurrency = max(1, concurrency)
    semaphore = asyncio.Semaphore(concurrency)

    async def process_single(url):
        async with semaphore:
            pipeline = Bili2MindPipeline()
            try:
                result = await pipeline.run(url)
                if result.get("status") in ["success", "skipped_all"]:
                    return {"url": url, "status": "success", "final_path": result.get("final_path")}
                return {"url": url, "status": "failed", "error": result.get("error")}
            except Exception as error:
                return {"url": url, "status": "failed", "error": str(error)}

    print(f"Batch processing started: {len(urls)} videos, concurrency={concurrency}")
    tasks = [process_single(url) for url in urls]
    results = await asyncio.gather(*tasks)

    success_count = sum(1 for item in results if item["status"] == "success")
    failed_count = sum(1 for item in results if item["status"] == "failed")

    print("Batch processing completed.")
    print(f"Total: {len(urls)} | Success: {success_count} | Failed: {failed_count}")
    for index, item in enumerate(results, 1):
        if item["status"] == "success":
            print(f"{index}. {item['url']}")
            print(f"   Status: Success")
            print(f"   Output: {item.get('final_path', 'N/A')}")
        else:
            print(f"{index}. {item['url']}")
            print(f"   Status: Failed")
            print(f"   Error: {item.get('error', 'Unknown error')}")
    if failed_count > 0:
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(main())
