import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import java.time.Duration

fun main() {
    val request = HttpRequest.newBuilder(URI.create("https://voxpond.com/api/reviews/google?id=ChIJb8Jg9pZYwokR-qHGtvSkLzs"))
        .header("Authorization", "Bearer YOUR_API_TOKEN")
        .timeout(Duration.ofSeconds(65))
        .build()

    val response = HttpClient.newHttpClient()
        .send(request, HttpResponse.BodyHandlers.ofString())

    check(response.statusCode() < 400) { response.body() }

    println(response.body())
}
