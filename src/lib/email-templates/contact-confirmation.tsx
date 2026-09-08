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
  subject?: string
  message?: string
}

const Email = ({ name, subject, message }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>We have your message — SnowGlo replies within one business day.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={wordmark}>S N O W G L O</Text>
        <Heading style={heading}>Message received</Heading>
        <Text style={paragraph}>
          {name ? `Thank you, ${name}.` : 'Thank you.'} Your note reached us and
          Jessica&rsquo;s team replies within one business day.
        </Text>

        {(subject || message) && (
          <Section style={quote}>
            {subject && <Text style={label}>{subject}</Text>}
            {message && <Text style={quoteText}>{message}</Text>}
          </Section>
        )}

        <Hr style={rule} />
        <Text style={footer}>SnowGlo &middot; snowglo.me</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: 'We have your message — SnowGlo',
  displayName: 'Contact form confirmation',
  previewData: {
    name: 'Alex',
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
const heading = { fontSize: '28px', color: '#141414', margin: '0 0 16px', fontWeight: 400 }
const paragraph = { fontSize: '15px', lineHeight: '24px', color: '#3a3a3a', margin: '0 0 20px' }
const quote = { borderLeft: '2px solid #c9a227', padding: '4px 0 4px 16px', margin: '0 0 24px' }
const label = {
  fontFamily: 'Courier New, monospace',
  fontSize: '11px',
  letterSpacing: '2px',
  textTransform: 'uppercase' as const,
  color: '#8a8a8a',
  margin: '0 0 8px',
}
const quoteText = { fontSize: '15px', lineHeight: '24px', color: '#3a3a3a', margin: 0 }
const rule = { borderColor: '#e6e6e6', margin: '28px 0 16px' }
const footer = {
  fontFamily: 'Courier New, monospace',
  fontSize: '11px',
  letterSpacing: '2px',
  color: '#8a8a8a',
  margin: 0,
}
