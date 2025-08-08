const MAX_CONCURRENCY = 2;
const urls = [
  "https://www.swapi.tech/api/people/1",
  "https://www.swapi.tech/api/planets/3",
  "https://www.swapi.tech/api/starships/9",
  "https://notvalidurl.com/",
];

async function runUrlsArray(urls, limit) {
  const results = new Array(urls.length);
  let currentUrlIndex = 0;

  const fetchUrl = async () => {
    while (currentUrlIndex < urls.length) {
      const index = currentUrlIndex++;

      try {
        const response = await fetch(urls[index]);
        results[index] = await response.json();
      } catch (error) {
        results[index] = { error: error.message };
      }
    }
  };

  const activeRequests = [];

  for (let i = 0; i < limit && i < urls.length; i++) {
    const request = fetchUrl();
    activeRequests.push(request);
  }

  await Promise.all(activeRequests);

  return results;
}

module.exports = { runUrlsArray };
