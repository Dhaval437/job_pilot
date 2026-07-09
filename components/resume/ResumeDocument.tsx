import React from 'react'
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer'

// Create styles
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    padding: 40,
    fontFamily: 'Helvetica',
  },
  header: {
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingBottom: 10,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#111827',
  },
  contactInfo: {
    fontSize: 10,
    color: '#4B5563',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
    textTransform: 'uppercase',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingBottom: 4,
  },
  summary: {
    fontSize: 10,
    color: '#374151',
    lineHeight: 1.5,
  },
  experienceItem: {
    marginBottom: 12,
  },
  experienceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  jobTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#111827',
  },
  company: {
    fontSize: 11,
    color: '#374151',
    fontWeight: 'medium',
  },
  date: {
    fontSize: 10,
    color: '#6B7280',
  },
  bulletPoint: {
    flexDirection: 'row',
    marginBottom: 4,
    paddingLeft: 8,
  },
  bulletText: {
    fontSize: 10,
    color: '#374151',
    lineHeight: 1.4,
    flex: 1,
  },
  bulletDot: {
    width: 3,
    height: 3,
    backgroundColor: '#374151',
    borderRadius: 1.5,
    marginRight: 6,
    marginTop: 4,
  },
  educationItem: {
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  educationDetails: {
    flex: 1,
  },
  degree: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#111827',
  },
  institution: {
    fontSize: 10,
    color: '#374151',
  },
  skillsText: {
    fontSize: 10,
    color: '#374151',
    lineHeight: 1.5,
  }
})

interface ResumeData {
  summary: string
  workExperience: {
    company: string
    title: string
    date: string
    bullets: string[]
  }[]
  education: {
    institution: string
    degree: string
    date: string
  }[]
  skills: string[]
}

interface ProfileHeader {
  full_name: string
  email: string
  phone: string
  location: string
  linkedin_url?: string
  portfolio_url?: string
}

interface ResumeDocumentProps {
  data: ResumeData
  header: ProfileHeader
}

export function ResumeDocument({ data, header }: ResumeDocumentProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>{header.full_name || 'Your Name'}</Text>
          <View style={styles.contactInfo}>
            {header.email && <Text>{header.email}</Text>}
            {header.phone && <Text>• {header.phone}</Text>}
            {header.location && <Text>• {header.location}</Text>}
            {header.linkedin_url && <Text>• {header.linkedin_url}</Text>}
            {header.portfolio_url && <Text>• {header.portfolio_url}</Text>}
          </View>
        </View>

        {/* Summary */}
        {data.summary && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Professional Summary</Text>
            <Text style={styles.summary}>{data.summary}</Text>
          </View>
        )}

        {/* Experience */}
        {data.workExperience && data.workExperience.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Work Experience</Text>
            {data.workExperience.map((exp, index) => (
              <View key={index} style={styles.experienceItem}>
                <View style={styles.experienceHeader}>
                  <Text style={styles.jobTitle}>{exp.title}</Text>
                  <Text style={styles.date}>{exp.date}</Text>
                </View>
                <Text style={styles.company}>{exp.company}</Text>
                <View style={{ marginTop: 4 }}>
                  {exp.bullets.map((bullet, bIndex) => (
                    <View key={bIndex} style={styles.bulletPoint}>
                      <View style={styles.bulletDot} />
                      <Text style={styles.bulletText}>{bullet}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Education */}
        {data.education && data.education.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Education</Text>
            {data.education.map((edu, index) => (
              <View key={index} style={styles.educationItem}>
                <View style={styles.educationDetails}>
                  <Text style={styles.degree}>{edu.degree}</Text>
                  <Text style={styles.institution}>{edu.institution}</Text>
                </View>
                <Text style={styles.date}>{edu.date}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Skills */}
        {data.skills && data.skills.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Skills</Text>
            <Text style={styles.skillsText}>{data.skills.join(' • ')}</Text>
          </View>
        )}
      </Page>
    </Document>
  )
}
