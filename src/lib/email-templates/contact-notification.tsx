import React from 'react'
import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components'

import type { TemplateEntry } from './registry'

interface Props {
  name?: string
  email?: string
  subject?: string
  message?: string
}

const Email = ({ name, email, subject, message }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{`New message from ${name ?? 'a visitor'}`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={wordmark}>S N O W G L O</Text>
        <Heading style={heading}>New message</Heading>

        <Section>
          <Text style={row}>
            <span style={label}>From</span>
            <br />
            {name ?? 'Unknown'} {email ? `— ${email}` : ''}
          </Text>
          <Text style={row}>
            <span style={label}>Subject</span>
            <br />
            {subject ?? '—'}
          </Text>
          <Text style={row}>
            <span style={label}>Message</span>
            <br />
            {message ?? '—'}
          </Text>
        </Section>

        <Hr style={rule} />
        <Text style={footer}>Sent from the contact form on snowglo.me</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (data: Record<string, unknown>) =>
    `SnowGlo enquiry: ${(data['subject'] as string) || 'New message'}`,
  displayName: 'Contact form notification (Jessica)',
  to: 'jessica@snowglo.me',
  previewData: {
    name: 'Alex Rivera',
    email: 'alex@example.com',
    subject: 'Sizing & fit',
    message: 'Is the Nocturne Lace Bodysuit true to size?',
  },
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
const heading = { fontSize: '26px', color: '#141414', margin: '0 0 20px', fontWeight: 400 }
const row = { fontSize: '15px', lineHeight: '24px', color: '#3a3a3a', margin: '0 0 18px' }
const label = {
  fontFamily: 'Courier New, monospace',
  fontSize: '11px',
  letterSpacing: '2px',
  textTransform: 'uppercase' as const,
  color: '#8a8a8a',
}
const rule = { borderColor: '#e6e6e6', margin: '28px 0 16px' }
const footer = {
  fontFamily: 'Courier New, monospace',
  fontSize: '11px',
  letterSpacing: '2px',
  color: '#8a8a8a',
  margin: 0,
}
