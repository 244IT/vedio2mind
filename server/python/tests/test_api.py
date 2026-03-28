import requests
import json
import time

BASE_URL = "http://localhost:8000"

def test_server_health():
    print("=" * 50)
    print("测试服务器健康状态...")
    try:
        response = requests.get(f"{BASE_URL}/docs", timeout=5)
        if response.status_code == 200:
            print("✅ 服务器运行正常")
            return True
        else:
            print(f"❌ 服务器响应异常: {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("❌ 无法连接到服务器，请确保服务器已启动")
        return False

def test_process_video(url: str):
    print("=" * 50)
    print(f"测试视频处理接口...")
    print(f"URL: {url}")
    
    payload = {"url": url}
    
    try:
        start_time = time.time()
        response = requests.post(
            f"{BASE_URL}/api/process-video",
            json=payload,
            timeout=300
        )
        elapsed_time = time.time() - start_time
        
        print(f"响应状态码: {response.status_code}")
        print(f"响应时间: {elapsed_time:.2f}秒")
        
        if response.status_code == 200:
            result = response.json()
            print("✅ 处理成功!")
            print(f"状态: {result.get('status')}")
            print(f"消息: {result.get('message')}")
            
            if 'data' in result:
                files = result['data'].get('files', {})
                print("\n生成的文件:")
                for file_type, file_path in files.items():
                    print(f"  - {file_type}: {file_path}")
                
                print(f"\n最终输出: {result['data'].get('final_path')}")
        else:
            print(f"❌ 处理失败: {response.text}")
            
    except requests.exceptions.Timeout:
        print("❌ 请求超时 (超过300秒)")
    except Exception as e:
        print(f"❌ 请求异常: {e}")

def test_process_batch(urls: list, concurrency: int = 3):
    print("=" * 50)
    print(f"测试批量处理接口...")
    print(f"URL数量: {len(urls)}")
    print(f"并发数: {concurrency}")
    print(f"URL列表:")
    for i, url in enumerate(urls, 1):
        print(f"  {i}. {url}")
    
    payload = {"urls": urls, "concurrency": concurrency}
    
    try:
        start_time = time.time()
        response = requests.post(
            f"{BASE_URL}/api/process-batch",
            json=payload,
            timeout=600
        )
        elapsed_time = time.time() - start_time
        
        print(f"\n响应状态码: {response.status_code}")
        print(f"响应时间: {elapsed_time:.2f}秒")
        
        if response.status_code == 200:
            result = response.json()
            print("✅ 批量处理请求提交成功!")
            print(f"批量ID: {result.get('batch_id')}")
            print(f"总任务数: {result.get('total')}")
            print(f"并发数: {result.get('concurrency')}")
            print(f"\n任务列表:")
            for i, task in enumerate(result.get('tasks', []), 1):
                print(f"  {i}. 任务ID: {task.get('task_id')}")
                print(f"     URL: {task.get('url')}")
                print(f"     状态: {task.get('status')}")
        else:
            print(f"❌ 批量处理失败: {response.text}")
            
    except requests.exceptions.Timeout:
        print("❌ 请求超时 (超过600秒)")
    except Exception as e:
        print(f"❌ 请求异常: {e}")

def test_process_batch_stream(urls: list, concurrency: int = 3):
    print("=" * 50)
    print(f"测试批量处理流式接口...")
    print(f"URL数量: {len(urls)}")
    print(f"并发数: {concurrency}")
    
    payload = {"urls": urls, "concurrency": concurrency}
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/process-batch-stream",
            json=payload,
            stream=True,
            timeout=600
        )
        
        print(f"响应状态码: {response.status_code}")
        
        if response.status_code == 200:
            print("✅ 批量处理流式连接成功!")
            print("\n实时进度:")
            
            for line in response.iter_lines():
                if line:
                    line = line.decode('utf-8')
                    if line.startswith('data: '):
                        try:
                            data = json.loads(line[6:])
                            msg_type = data.get('type')
                            
                            if msg_type == 'batch_started':
                                print(f"\n📦 批量处理开始")
                                print(f"   批量ID: {data.get('batch_id')}")
                                print(f"   总任务数: {data.get('total')}")
                                print(f"   并发数: {data.get('concurrency')}")
                            elif msg_type == 'task_created':
                                print(f"\n📝 任务创建: {data.get('task_id')[:8]}...")
                                print(f"   URL: {data.get('url')}")
                            elif msg_type == 'task_progress':
                                print(f"⏳ 任务进度: {data.get('task_id')[:8]}... - {data.get('step')} ({data.get('progress', 0)}%)")
                            elif msg_type == 'task_completed':
                                print(f"✅ 任务完成: {data.get('task_id')[:8]}...")
                                print(f"   URL: {data.get('url')}")
                            elif msg_type == 'task_failed':
                                print(f"❌ 任务失败: {data.get('task_id')[:8]}...")
                                print(f"   URL: {data.get('url')}")
                                print(f"   错误: {data.get('error')}")
                            elif msg_type == 'batch_completed':
                                print(f"\n🎉 批量处理完成!")
                                print(f"   总任务数: {data.get('total')}")
                                print(f"   成功: {data.get('completed')}")
                                print(f"   失败: {data.get('failed')}")
                            elif msg_type == 'error':
                                print(f"\n❌ 错误: {data.get('error')}")
                        except json.JSONDecodeError as e:
                            print(f"解析错误: {e}")
        else:
            print(f"❌ 批量处理失败: {response.text}")
            
    except requests.exceptions.Timeout:
        print("❌ 请求超时 (超过600秒)")
    except Exception as e:
        print(f"❌ 请求异常: {e}")

def test_get_batch_status(batch_id: str):
    print("=" * 50)
    print(f"测试获取批量处理状态...")
    print(f"批量ID: {batch_id}")
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/batch-status/{batch_id}",
            timeout=30
        )
        
        print(f"响应状态码: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print("✅ 获取状态成功!")
            print(f"批量ID: {result.get('batch_id')}")
            print(f"总任务数: {result.get('total')}")
            print(f"已完成: {result.get('completed')}")
            print(f"失败: {result.get('failed')}")
            print(f"状态: {result.get('status')}")
            
            print(f"\n任务详情:")
            for task_id, task_info in result.get('tasks', {}).items():
                print(f"  任务ID: {task_id[:8]}...")
                print(f"    URL: {task_info.get('url')}")
                print(f"    状态: {task_info.get('status')}")
                print(f"    进度: {task_info.get('progress', 0)}%")
        else:
            print(f"❌ 获取状态失败: {response.text}")
            
    except Exception as e:
        print(f"❌ 请求异常: {e}")

def test_process_image(url: str):
    print("=" * 50)
    print(f"测试图片处理接口...")
    print(f"URL: {url}")
    
    payload = {"url": url}
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/process-image",
            json=payload,
            timeout=30
        )
        
        print(f"响应状态码: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print("✅ 处理成功!")
            print(json.dumps(result, indent=2, ensure_ascii=False))
        else:
            print(f"❌ 处理失败: {response.text}")
            
    except Exception as e:
        print(f"❌ 请求异常: {e}")

def test_get_file(file_path: str):
    print("=" * 50)
    print(f"测试获取文件...")
    print(f"路径: {file_path}")
    
    try:
        response = requests.get(
            f"{BASE_URL}/files/{file_path}",
            timeout=30
        )
        
        print(f"响应状态码: {response.status_code}")
        print(f"Content-Type: {response.headers.get('Content-Type')}")
        
        if response.status_code == 200:
            print("✅ 文件获取成功!")
            content_length = len(response.content)
            print(f"文件大小: {content_length} bytes")
        else:
            print(f"❌ 获取失败: {response.text}")
            
    except Exception as e:
        print(f"❌ 请求异常: {e}")

if __name__ == "__main__":
    print("\n" + "=" * 50)
    print("Bili2Mind API 测试脚本")
    print("=" * 50 + "\n")
    
    if not test_server_health():
        print("\n请先启动服务器: python -m uvicorn src.server.api_server:app --reload")
        exit(1)
    
    print("\n选择测试:")
    print("1. 测试视频处理")
    print("2. 测试图片处理")
    print("3. 测试获取文件")
    print("4. 测试批量处理")
    print("5. 测试批量处理(流式)")
    print("6. 测试获取批量状态")
    print("7. 运行所有测试")
    print("0. 退出")
    
    choice = input("\n请输入选项: ").strip()
    
    if choice == "1":
        url = input("请输入B站视频URL (直接回车使用默认): ").strip()
        if not url:
            url = "https://www.bilibili.com/video/BV17KSrBPEMe"
        test_process_video(url)
    elif choice == "2":
        url = input("请输入图片URL (直接回车使用默认): ").strip()
        if not url:
            url = "https://example.com/test.jpg"
        test_process_image(url)
    elif choice == "3":
        path = input("请输入文件路径: ").strip()
        if path:
            test_get_file(path)
    elif choice == "4":
        urls_input = input("请输入B站视频URL列表(逗号分隔, 直接回车使用默认): ").strip()
        if urls_input:
            urls = [u.strip() for u in urls_input.split(",") if u.strip()]
        else:
            urls = [
                "https://www.bilibili.com/video/BV17KSrBPEMe",
                "https://www.bilibili.com/video/BV1zW42167Ab"
            ]
        concurrency = input("请输入并发数 (直接回车使用默认3): ").strip()
        concurrency = int(concurrency) if concurrency else 3
        test_process_batch(urls, concurrency)
    elif choice == "5":
        urls_input = input("请输入B站视频URL列表(逗号分隔, 直接回车使用默认): ").strip()
        if urls_input:
            urls = [u.strip() for u in urls_input.split(",") if u.strip()]
        else:
            urls = [
                "https://www.bilibili.com/video/BV17KSrBPEMe",
                "https://www.bilibili.com/video/BV1zW42167Ab"
            ]
        concurrency = input("请输入并发数 (直接回车使用默认3): ").strip()
        concurrency = int(concurrency) if concurrency else 3
        test_process_batch_stream(urls, concurrency)
    elif choice == "6":
        batch_id = input("请输入批量ID: ").strip()
        if batch_id:
            test_get_batch_status(batch_id)
    elif choice == "7":
        test_process_video("https://www.bilibili.com/video/BV17KSrBPEMe")
        print("\n")
        test_process_image("https://example.com/test.jpg")
        print("\n")
        test_process_batch([
            "https://www.bilibili.com/video/BV17KSrBPEMe",
            "https://www.bilibili.com/video/BV1zW42167Ab"
        ], 2)
    else:
        print("退出测试")
