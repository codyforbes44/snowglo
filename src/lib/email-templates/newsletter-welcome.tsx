import React from 'react'
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Text,
} from '@react-email/components'

import type { TemplateEntry } from './registry'

const Email = () => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>You&rsquo;re on the list — welcome to the after-hours.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={wordmark}>S N O W G L O</Text>
        <Heading style={heading}>Welcome to the after-hours</Heading>
        <Text style={paragraph}>
          You&rsquo;re on the list. Expect first look at new pieces, restocks and
          the occasional note from Jessica — nothing more.
        </Text>
        <Button style={button} href="https://www.snowglo.me/signature">
          Browse the shop
        </Button>
        <Hr style={rule} />
        <Text style={footer}>SnowGlo &middot; snowglo.me</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: "You're on the list — SnowGlo",
  displayName: 'Newsletter welcome',
  previewData: {},
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Helvetica, Arial, sans-serif' }
const container = { padding: '32px 28px', maxWidth: '560px' }
const wordmark = {
  fontFamily: 'Courier New, monospace',
  fontSize: '11px',
  letterSpacing: '4px',
  color: '#8a8a8a',
  margin: '0 0 24px',
}
const heading = { fontSize: '28px', color: '#141414', margin: '0 0 16px', fontWeight: 400 }
const paragraph = { fontSize: '15px', lineHeight: '24px', color: '#3a3a3a', margin: '0 0 24px' }
const button = {
  backgroundColor: '#141414',
  color: '#f5f1e8',
  fontFamily: 'Courier New, monospace',
  fontSize: '12px',
  letterSpacing: '2px',
  textTransform: 'uppercase' as const,
  padding: '14px 28px',
  textDecoration: 'none',
  display: 'inline-block',
}
const rule = { borderColor: '#e6e6e6', margin: '28px 0 16px' }
const footer = {
  fontFamily: 'Courier New, monospace',
  fontSize: '11px',
  letterSpacing: '2px',
  color: '#8a8a8a',
  margin: 0,
}
