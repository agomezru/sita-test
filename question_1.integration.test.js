const { runUrlsArray } = require("./question_1");

describe("runUrlsArray - Integration Tests", () => {
  test("should fetch real Star Wars API data with concurrency limit", async () => {
    const urls = [
      "https://www.swapi.tech/api/people/1",
      "https://www.swapi.tech/api/planets/3",
      "https://www.swapi.tech/api/starships/9",
    ];

    const result = await runUrlsArray(urls, 2);

    expect(result).toHaveLength(3);

    expect(result[0]).toHaveProperty("result");
    expect(result[0].result).toHaveProperty("properties");
    expect(result[0].result.properties).toHaveProperty("name");

    expect(result[1]).toHaveProperty("result");
    expect(result[1].result).toHaveProperty("properties");
    expect(result[1].result.properties).toHaveProperty("name");

    expect(result[2]).toHaveProperty("result");
    expect(result[2].result).toHaveProperty("properties");
    expect(result[2].result.properties).toHaveProperty("name");
  }, 10000);

  test("should handle mix of valid and invalid URLs", async () => {
    const urls = [
      "https://www.swapi.tech/api/people/1",
      "https://notvalidurl.com/",
      "https://www.swapi.tech/api/planets/3",
    ];

    const result = await runUrlsArray(urls, 2);

    expect(result).toHaveLength(3);

    expect(result[0]).toHaveProperty("result");
    expect(result[0].result).toHaveProperty("properties");

    expect(result[1]).toHaveProperty("error");

    expect(result[2]).toHaveProperty("result");
    expect(result[2].result).toHaveProperty("properties");
  }, 10000);

  test("should maintain correct order with real API calls", async () => {
    const urls = [
      "https://www.swapi.tech/api/people/1",
      "https://www.swapi.tech/api/planets/3",
      "https://www.swapi.tech/api/starships/9",
    ];

    const result = await runUrlsArray(urls, 3);

    expect(result).toHaveLength(3);

    expect(result[0].result.properties.name).toBe("Luke Skywalker");
    expect(result[1].result.properties.name).toBe("Yavin IV");
    expect(result[2].result.properties.name).toBe("Death Star");
  }, 15000);

  test("should work with concurrency limit of 1", async () => {
    const urls = [
      "https://www.swapi.tech/api/people/1",
      "https://www.swapi.tech/api/planets/3",
    ];

    const startTime = Date.now();
    const result = await runUrlsArray(urls, 1);
    const endTime = Date.now();

    expect(result).toHaveLength(2);
    expect(result[0]).toHaveProperty("result");
    expect(result[1]).toHaveProperty("result");

    console.log(`Execution time with concurrency 1: ${endTime - startTime}ms`);
  }, 15000);

  test("should handle empty array", async () => {
    const result = await runUrlsArray([], 2);
    expect(result).toEqual([]);
  });

  test("should handle single URL", async () => {
    const urls = ["https://www.swapi.tech/api/people/1"];

    const result = await runUrlsArray(urls, 1);

    expect(result).toHaveLength(1);
    expect(result[0]).toHaveProperty("result");
    expect(result[0].result.properties.name).toBe("Luke Skywalker");
  }, 10000);
});
