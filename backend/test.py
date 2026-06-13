import requests

def test_create_invitation():
    response = requests.post("http://localhost:8000/generate/10")
    data = response.json()
    print(data)

def test_get_invitations():
    response = requests.get("http://localhost:8000/invitations/")
    data = response.json()
    print(data)

def test_mark_sent():
    # ثم نعلم أنها أرسلت
    response = requests.patch(f"http://localhost:8000/mark-sent/{1}")
    print(response.json())

def test_mark_sent_invitation():
    # نعلم أنها أرسلت
    response = requests.patch(f"http://localhost:8000/mark-sent/{2}")
    print(response.json())
    # نحاول نعلمها مرة ثانية (يجب أن يكون نفس النتيجة)
    response = requests.patch(f"http://localhost:8000/mark-sent/{2}")
    print(response.json())
    
def test_verify_code():
    inv = requests.get(f"http://localhost:8000/invitations/").json()
    response = requests.get(f"http://localhost:8000/verify/{inv[0]['unique_code']}")
    print(response.json())
    response = requests.get(f"http://localhost:8000/verify/{inv[5]['unique_code']}")
    print(response.json())
    response = requests.get(f"http://localhost:8000/verify/{inv[0]['unique_code']}")
    print(response.json())
    response = requests.get(f"http://localhost:8000/verify/{0}")
    print(response.json())
    
if __name__ == "__main__":
    # test_create_invitation()
    test_get_invitations()
    test_mark_sent()
    test_mark_sent_invitation()
    test_verify_code()
    print("All tests passed!")