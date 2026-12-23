type SeedDocument = {
    readonly id: string;
    readonly title: string;
    readonly text: string;
};

export const networkingLesson: SeedDocument = {
    id: "networking-basics",
    title: "How a browser reaches a website",
    text: [
        "A browser starts with a hostname, such as example.com. The Domain Name System (DNS) can resolve that hostname to an IP address. A cached DNS result can spare the browser from waiting for a fresh lookup.",
        "IP addresses help routers forward packets toward their destination. A packet may pass through several routers before reaching the network that hosts the website.",
        "An HTTP request asks the server for a resource, such as a web page. The server sends an HTTP response with a status code and, when applicable, the requested content.",
    ].join("\n\n"),
};