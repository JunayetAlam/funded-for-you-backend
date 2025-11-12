import { env } from "@/env";
import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Link,
  Preview,
  Text,
} from "@react-email/components";
import React from "react";

interface NotionMagicLinkEmailProps {
  token?: string;
}

export const MagicVerifyLinkEmail = ({ token }: NotionMagicLinkEmailProps) => {
  const verifyEmailUrl = `${env.FRONTEND_URL}/auth/verify-email?token=${token}`;

  return (
    <Html>
      <Head />
      <Body style={main}>
        <Preview>Verify your email address</Preview>

        <Container style={container}>
          <Img
            src={`${env.SERVER_URL}/public/assets/logo.png`}
            width="60"
            height="60"
            alt="Logo"
            style={{
              margin: "30px auto 0 auto",
            }}
          />
          <Text
            style={{
              ...text,
              textAlign: "center",
              fontWeight: 500,
              marginTop: 10,
              fontSize: 20,
            }}>
            Founded For You
          </Text>
          <Heading
            style={{
              ...h1,
              marginTop: 0,
              marginBottom: 20,
              textAlign: "center",
            }}>
            Verify email
          </Heading>
          <Link
            href={verifyEmailUrl}
            target="_blank"
            style={{
              ...link,
              display: "block",
              marginBottom: "16px",
              background: "#297056",
              padding: "10px 20px",
              borderRadius: "10px",
              textAlign: "center",
              marginLeft: "auto",
              marginRight: "auto",
              width: "fit-content",
              color: "white",
              textDecoration: "none",
              fontWeight: "700",
            }}>
            Click here to verify account
          </Link>
          <Text style={{ ...text, marginBottom: "14px" }}>
            Or, copy and paste this link on any browser:
          </Text>
          <code style={code}>{verifyEmailUrl}</code>
          <Text
            style={{
              ...text,
              color: "#ababab",
              marginTop: "14px",
              marginBottom: "16px",
            }}>
            If you didn&apos;t sign up for an account with us, you can safely
            ignore this email.{" "}
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

MagicVerifyLinkEmail.PreviewProps = {
  loginCode: "sparo-ndigo-amurt-secan",
} as NotionMagicLinkEmailProps;

const main = {
  backgroundColor: "#ffffff",
};

const container = {
  paddingLeft: "12px",
  paddingRight: "12px",
  margin: "0 auto",
};

const h1 = {
  color: "#333",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
  fontSize: "24px",
  fontWeight: "bold",
  margin: "40px 0",
  padding: "0",
};

const link = {
  color: "#2754C5",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
  fontSize: "14px",
  textDecoration: "underline",
};

const text = {
  color: "#333",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
  fontSize: "14px",
  margin: "24px 0",
};

const footer = {
  color: "#898989",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
  fontSize: "12px",
  lineHeight: "22px",
  marginTop: "12px",
  marginBottom: "24px",
};

const code = {
  display: "inline-block",
  padding: "16px 4.5%",
  width: "90.5%",
  backgroundColor: "#f4f4f4",
  borderRadius: "5px",
  border: "1px solid #eee",
  color: "#333",
};
