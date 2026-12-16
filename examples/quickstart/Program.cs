using System.Net.Http.Headers;
using System.Text.Json.Nodes;

using var client = new HttpClient { Timeout = TimeSpan.FromSeconds(65) };
client.DefaultRequestHeaders.Authorization =
    new AuthenticationHeaderValue("Bearer", "YOUR_API_TOKEN");

using var response = await client.GetAsync("https://voxpond.com/api/reviews/google?id=ChIJb8Jg9pZYwokR-qHGtvSkLzs");
var body = await response.Content.ReadAsStringAsync();

if (!response.IsSuccessStatusCode)
{
    throw new HttpRequestException(body);
}

var data = JsonNode.Parse(body)!;
Console.WriteLine(data["reviews"]);
