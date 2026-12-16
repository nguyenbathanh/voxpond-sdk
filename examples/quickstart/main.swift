import Foundation

var request = URLRequest(url: URL(string: "https://voxpond.com/api/reviews/google?id=ChIJb8Jg9pZYwokR-qHGtvSkLzs")!)
request.setValue("Bearer YOUR_API_TOKEN", forHTTPHeaderField: "Authorization")
request.timeoutInterval = 65

let (body, response) = try await URLSession.shared.data(for: request)

if (response as! HTTPURLResponse).statusCode >= 400 {
    fatalError(String(decoding: body, as: UTF8.self))
}

let data = try JSONSerialization.jsonObject(with: body) as! [String: Any]
print(data["reviews"]!)
