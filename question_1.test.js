global.fetch = jest.fn();

const { runUrlsArray } = require("./question_1");

describe("runUrlsArray", () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("should fetch all URLs successfully with concurrency limit", async () => {
    const urls = [
      "https://api.example.com/1",
      "https://api.example.com/2",
      "https://api.example.com/3",
    ];

    const mockResponses = [
      { data: "response1" },
      { data: "response2" },
      { data: "response3" },
    ];

    fetch
      .mockResolvedValueOnce({
        json: jest.fn().mockResolvedValue(mockResponses[0]),
      })
      .mockResolvedValueOnce({
        json: jest.fn().mockResolvedValue(mockResponses[1]),
      })
      .mockResolvedValueOnce({
        json: jest.fn().mockResolvedValue(mockResponses[2]),
      });

    const result = await runUrlsArray(urls, 2);

    expect(fetch).toHaveBeenCalledTimes(3);
    expect(result).toEqual(mockResponses);
    expect(result).toHaveLength(3);
  });

  test("should handle fetch errors gracefully", async () => {
    const urls = [
      "https://api.example.com/valid",
      "https://invalid-url.com/error",
    ];

    fetch
      .mockResolvedValueOnce({
        json: jest.fn().mockResolvedValue({ data: "success" }),
      })
      .mockRejectedValueOnce(new Error("Network error"));

    const result = await runUrlsArray(urls, 2);

    expect(fetch).toHaveBeenCalledTimes(2);
    expect(result[0]).toEqual({ data: "success" });
    expect(result[1]).toEqual({ error: "Network error" });
  });

  test("should respect concurrency limit", async () => {
    const urls = [
      "https://api.example.com/1",
      "https://api.example.com/2",
      "https://api.example.com/3",
      "https://api.example.com/4",
    ];

    let activeRequests = 0;
    let maxConcurrentRequests = 0;

    fetch.mockImplementation(() => {
      activeRequests++;
      maxConcurrentRequests = Math.max(maxConcurrentRequests, activeRequests);

      return new Promise((resolve) => {
        setTimeout(() => {
          activeRequests--;
          resolve({
            json: jest.fn().mockResolvedValue({ data: "response" }),
          });
        }, 100);
      });
    });

    await runUrlsArray(urls, 2);

    expect(maxConcurrentRequests).toBeLessThanOrEqual(2);
    expect(fetch).toHaveBeenCalledTimes(4);
  });

  test("should handle empty URLs array", async () => {
    const result = await runUrlsArray([], 2);

    expect(result).toEqual([]);
    expect(fetch).not.toHaveBeenCalled();
  });

  test("should handle limit greater than URLs length", async () => {
    const urls = ["https://api.example.com/1"];

    fetch.mockResolvedValueOnce({
      json: jest.fn().mockResolvedValue({ data: "response" }),
    });

    const result = await runUrlsArray(urls, 5);

    expect(fetch).toHaveBeenCalledTimes(1);
    expect(result).toEqual([{ data: "response" }]);
  });

  test("should handle JSON parsing errors", async () => {
    const urls = ["https://api.example.com/invalid-json"];

    fetch.mockResolvedValueOnce({
      json: jest.fn().mockRejectedValue(new Error("Invalid JSON")),
    });

    const result = await runUrlsArray(urls, 1);

    expect(result[0]).toEqual({ error: "Invalid JSON" });
  });

  test("should maintain correct order of results", async () => {
    const urls = [
      "https://api.example.com/slow",
      "https://api.example.com/fast",
      "https://api.example.com/medium",
    ];

    fetch
      .mockImplementationOnce(
        () =>
          new Promise((resolve) =>
            setTimeout(
              () =>
                resolve({
                  json: jest.fn().mockResolvedValue({ id: 1, speed: "slow" }),
                }),
              300
            )
          )
      )
      .mockImplementationOnce(
        () =>
          new Promise((resolve) =>
            setTimeout(
              () =>
                resolve({
                  json: jest.fn().mockResolvedValue({ id: 2, speed: "fast" }),
                }),
              100
            )
          )
      )
      .mockImplementationOnce(
        () =>
          new Promise((resolve) =>
            setTimeout(
              () =>
                resolve({
                  json: jest.fn().mockResolvedValue({ id: 3, speed: "medium" }),
                }),
              200
            )
          )
      );

    const result = await runUrlsArray(urls, 3);

    expect(result[0]).toEqual({ id: 1, speed: "slow" });
    expect(result[1]).toEqual({ id: 2, speed: "fast" });
    expect(result[2]).toEqual({ id: 3, speed: "medium" });
  });

  test("should handle zero concurrency limit", async () => {
    const urls = ["https://api.example.com/1"];

    const result = await runUrlsArray(urls, 0);

    expect(result).toEqual([undefined]);
    expect(fetch).not.toHaveBeenCalled();
  });
});
