<?php

$ch = curl_init('https://voxpond.com/api/reviews/google?id=ChIJb8Jg9pZYwokR-qHGtvSkLzs');
curl_setopt_array($ch, [
    CURLOPT_HTTPHEADER => ['Authorization: Bearer YOUR_API_TOKEN'],
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 65,
]);

$body = curl_exec($ch);
if ($body === false) {
    throw new RuntimeException(curl_error($ch));
}
if (curl_getinfo($ch, CURLINFO_RESPONSE_CODE) >= 400) {
    throw new RuntimeException($body);
}

$data = json_decode($body, true);
print_r($data['reviews']);
