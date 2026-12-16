const response = await fetch(
  'https://voxpond.com/api/reviews/google?id=ChIJb8Jg9pZYwokR-qHGtvSkLzs',
  { headers: { Authorization: 'Bearer YOUR_API_TOKEN' } }
);

if (!response.ok) {
  throw new Error(await response.text());
}

const data = await response.json();
console.log(data.reviews);
