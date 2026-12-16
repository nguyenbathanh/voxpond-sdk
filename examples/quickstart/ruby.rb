require 'json'
require 'net/http'

uri = URI('https://voxpond.com/api/reviews/google?id=ChIJb8Jg9pZYwokR-qHGtvSkLzs')
request = Net::HTTP::Get.new(uri)
request['Authorization'] = 'Bearer YOUR_API_TOKEN'

response = Net::HTTP.start(
  uri.host, uri.port, use_ssl: uri.scheme == 'https', read_timeout: 65
) { |http| http.request(request) }

raise response.body unless response.is_a?(Net::HTTPSuccess)

data = JSON.parse(response.body)
pp data['reviews']
