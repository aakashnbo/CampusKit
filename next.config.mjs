/** @type {import('next').NextConfig} */

const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "libro-images.s3.amazonaws.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "libro-images.s3.us-west-2.amazonaws.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "github.githubassets.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "static.figma.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "www.notion.so",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "about.coursera.org",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "d3njjcbhbojbot.cloudfront.net",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "react.dev",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cdn.dribbble.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "www.microsoft.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "aws.amazon.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "www.autodesk.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "www.google.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "www.grammarly.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "snyk.io",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "www.zotero.org",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "todoist.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "www.todoist.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
