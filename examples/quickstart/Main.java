import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

public class Main {
    public static void main(String[] args) throws Exception {
        HttpRequest request = HttpRequest.newBuilder(URI.create("https://voxpond.com/api/reviews/google?id=ChIJb8Jg9pZYwokR-qHGtvSkLzs"))
            .header("Authorization", "Bearer YOUR_API_TOKEN")
            .timeout(Duration.ofSeconds(65))
            .build();

        HttpResponse<String> response = HttpClient.newHttpClient()
            .send(request, HttpResponse.BodyHandlers.ofString());

        if (response.statusCode() >= 400) {
            throw new RuntimeException(response.body());
        }

        System.out.println(response.body());
    }
}
