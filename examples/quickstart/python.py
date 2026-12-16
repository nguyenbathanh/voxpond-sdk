import json
from urllib.parse import urlencode
from urllib.request import Request, urlopen

params = urlencode({
    'id': 'ChIJb8Jg9pZYwokR-qHGtvSkLzs',
})
request = Request(
    'https://voxpond.com/api/reviews/google?' + params,
    headers={'Authorization': 'Bearer YOUR_API_TOKEN'},
)

with urlopen(request, timeout=65) as response:
    data = json.load(response)

print(data['reviews'])
