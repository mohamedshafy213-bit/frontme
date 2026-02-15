# Dashboard Frontend Integration Guide

This document provides complete guidance for the frontend team to implement the 3 dashboard views (Admin, Institute, and Audit) for the Student Information System.

---

## Table of Contents

1. [Overview](#overview)
2. [Dashboard Architecture](#dashboard-architecture)
3. [API Endpoints Reference](#api-endpoints-reference)
4. [Data Flow & Integration](#data-flow--integration)
5. [UI/UX Implementation Guide](#uiux-implementation-guide)
6. [Error Handling & Loading States](#error-handling--loading-states)
7. [Recommended Libraries](#recommended-libraries)

---

## Overview

### Dashboard Purpose

The SIS platform features 3 specialized dashboard views:

| Dashboard     | Target Users                                 | Purpose                                      |
| ------------- | -------------------------------------------- | -------------------------------------------- |
| **Admin**     | University Leadership, Deans                 | Strategic oversight, high-level KPIs, trends |
| **Institute** | Faculty, Department Heads, Training Officers | Day-to-day operations, student monitoring    |
| **Audit**     | Compliance Officers, System Admins           | Data integrity, system activity, compliance  |

### Base API URL

All dashboard endpoints are accessed via:

```
{BASE_URL}/AdminDashboard/*
{BASE_URL}/InstituteDashboard/*
{BASE_URL}/AuditDashboard/*
```

### Standard Response Format

All endpoints return a consistent response structure:

```json
{
  "isDone": true,
  "returnMessage": "Success",
  "singleObject": {
    /* widget-specific data */
  },
  "errorCode": null,
  "statusCode": null
}
```

**Error Response**:

```json
{
  "isDone": false,
  "returnMessage": "Error message",
  "singleObject": null,
  "errorCode": 500,
  "statusCode": 500
}
```

> **Note**: Access the actual data via the `singleObject` field, not `data`.

---

## Dashboard Architecture

### Page Structure

Each dashboard should be implemented as a separate page/route:

```
/dashboards/admin          → Admin Dashboard View
/dashboards/institute      → Institute Dashboard View
/dashboards/audit          → Audit Dashboard View
```

### Layout Recommendations

**Grid Layout**: Use a responsive grid system (e.g., CSS Grid or Flexbox)

```
┌─────────────────────────────────────────┐
│  Dashboard Header (Title + Filters)    │
├─────────────┬───────────┬───────────────┤
│   Widget 1  │ Widget 2  │   Widget 3    │
│   (Large)   │ (Medium)  │   (Medium)    │
├─────────────┴───────────┴───────────────┤
│   Widget 4 (Full Width - Table/Chart)  │
├─────────────────────────────────────────┤
│   Widget 5 (Full Width)                 │
└─────────────────────────────────────────┘
```

**Responsive Breakpoints**:

- Desktop (≥1200px): 3-column grid
- Tablet (768px-1199px): 2-column grid
- Mobile (<768px): Single column stack

---

## API Endpoints Reference

### 1. Admin Dashboard Endpoints

#### 1.1 Get Institutional KPIs

**Endpoint**: `GET /AdminDashboard/KPIs`

**Query Parameters**:
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `universityId` | int | No | null | Filter by university |
| `semesterId` | int | No | null | Filter by semester |

**Request Example**:

```javascript
GET /AdminDashboard/KPIs?semesterId=5
```

**Response Data Structure**:

```typescript
interface InstitutionalKpisDto {
  totalActiveStudents: number;
  percentChangeFromLastSemester: number;
  totalStaff: number;
  totalInstructors: number;
  averageGpa: number;
  currentSemesterEnrollments: number;
  activeDisciplineIncidents: number;
}
```

**Response Example**:

```json
{
  "isDone": true,
  "returnMessage": "Success",
  "data": {
    "totalActiveStudents": 1250,
    "percentChangeFromLastSemester": 3.5,
    "totalStaff": 85,
    "totalInstructors": 120,
    "averageGpa": 3.24,
    "currentSemesterEnrollments": 4580,
    "activeDisciplineIncidents": 12
  }
}
```

**UI Widget**: KPI Cards (6-7 stat cards)

---

#### 1.2 Get Enrollment Trend

**Endpoint**: `GET /AdminDashboard/EnrollmentTrend`

**Query Parameters**:
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `startDate` | DateTime | No | 12 months ago | Start date |
| `endDate` | DateTime | No | Now | End date |
| `universityId` | int | No | null | Filter by university |

**Request Example**:

```javascript
GET /AdminDashboard/EnrollmentTrend?startDate=2025-02-11&endDate=2026-02-11
```

**Response Data Structure**:

```typescript
interface EnrollmentTrendPointDto {
  year: number;
  month: number;
  studentCount: number;
  monthLabel: string; // "Jan 2026"
}

type EnrollmentTrendResponse = EnrollmentTrendPointDto[];
```

**Response Example**:

```json
{
  "isDone": true,
  "returnMessage": "Success",
  "data": [
    {
      "year": 2025,
      "month": 2,
      "studentCount": 1180,
      "monthLabel": "Feb 2025"
    },
    {
      "year": 2025,
      "month": 3,
      "studentCount": 1195,
      "monthLabel": "Mar 2025"
    },
    { "year": 2025, "month": 4, "studentCount": 1220, "monthLabel": "Apr 2025" }
  ]
}
```

**UI Widget**: Line Chart (X-axis: monthLabel, Y-axis: studentCount)

---

#### 1.3 Get GPA Distribution

**Endpoint**: `GET /AdminDashboard/GPADistribution`

**Query Parameters**:
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `semesterId` | int | No | null | Filter by semester |

**Response Data Structure**:

```typescript
interface GpaDistributionDto {
  gpaRange: string; // "0.0-0.5", "3.5-4.0"
  studentCount: number;
}

type GpaDistributionResponse = GpaDistributionDto[];
```

**Response Example**:

```json
{
  "isDone": true,
  "returnMessage": "Success",
  "data": [
    { "gpaRange": "0.0-0.5", "studentCount": 12 },
    { "gpaRange": "0.5-1.0", "studentCount": 25 },
    { "gpaRange": "3.5-4.0", "studentCount": 340 }
  ]
}
```

**UI Widget**: Histogram/Bar Chart (X-axis: gpaRange, Y-axis: studentCount)

---

#### 1.4 Get Demographics

**Endpoint**: `GET /AdminDashboard/Demographics`

**Response Data Structure**:

```typescript
interface DemographicBreakdownDto {
  label: string; // "Male", "Female", "Military", "Civilian"
  count: number;
  percentage: number; // e.g., 52.34
}

interface DemographicsDto {
  genderDistribution: DemographicBreakdownDto[];
  militaryDistribution: DemographicBreakdownDto[];
}
```

**Response Example**:

```json
{
  "isDone": true,
  "returnMessage": "Success",
  "data": {
    "genderDistribution": [
      { "label": "Male", "count": 980, "percentage": 78.4 },
      { "label": "Female", "count": 270, "percentage": 21.6 }
    ],
    "militaryDistribution": [
      { "label": "Military", "count": 1100, "percentage": 88.0 },
      { "label": "Civilian", "count": 150, "percentage": 12.0 }
    ]
  }
}
```

**UI Widget**: Dual Pie Charts (side-by-side or stacked)

---

#### 1.5 Get Level Performance

**Endpoint**: `GET /AdminDashboard/LevelPerformance`

**Query Parameters**:
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `semesterId` | int | No | null | Filter by semester |

**Response Data Structure**:

```typescript
interface LevelPerformanceDto {
  levelName: string; // "First Year", "Second Year"
  averageGpa: number;
  studentCount: number;
}

type LevelPerformanceResponse = LevelPerformanceDto[];
```

**Response Example**:

```json
{
  "isDone": true,
  "returnMessage": "Success",
  "data": [
    { "levelName": "Fourth Year", "averageGpa": 3.45, "studentCount": 250 },
    { "levelName": "Third Year", "averageGpa": 3.28, "studentCount": 310 },
    { "levelName": "Second Year", "averageGpa": 3.12, "studentCount": 340 }
  ]
}
```

**UI Widget**: Horizontal Bar Chart (sorted by averageGpa descending)

---

### 2. Institute Dashboard Endpoints

#### 2.1 Get Attendance Rate

**Endpoint**: `GET /InstituteDashboard/AttendanceRate`

**Query Parameters**:
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `startDate` | DateTime | No | 30 days ago | Start date |
| `endDate` | DateTime | No | Now | End date |

**Response Data Structure**:

```typescript
interface AttendanceBreakdownDto {
  attendanceType: string; // "Present", "Absent", "Tardy", "Excused", "EarlyLeave"
  count: number;
  percentage: number;
}

interface AttendanceRateDto {
  overallAttendanceRate: number; // e.g., 87.5
  breakdown: AttendanceBreakdownDto[];
}
```

**Response Example**:

```json
{
  "isDone": true,
  "returnMessage": "Success",
  "data": {
    "overallAttendanceRate": 87.5,
    "breakdown": [
      { "attendanceType": "Present", "count": 8750, "percentage": 87.5 },
      { "attendanceType": "Absent", "count": 420, "percentage": 4.2 },
      { "attendanceType": "Tardy", "count": 580, "percentage": 5.8 },
      { "attendanceType": "Excused", "count": 180, "percentage": 1.8 },
      { "attendanceType": "EarlyLeave", "count": 70, "percentage": 0.7 }
    ]
  }
}
```

**UI Widget**: Gauge Chart + Pie Chart (gauge for overall rate, pie for breakdown)

---

#### 2.2 Get Incident Funnel

**Endpoint**: `GET /InstituteDashboard/IncidentFunnel`

**Query Parameters**:
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `startDate` | DateTime | No | 90 days ago | Start date |

**Response Data Structure**:

```typescript
interface IncidentFunnelStageDto {
  status: string; // "Open", "InProgress", "Resolved", "Closed"
  count: number;
  stageOrder: number; // 1, 2, 3, 4
}

type IncidentFunnelResponse = IncidentFunnelStageDto[];
```

**Response Example**:

```json
{
  "isDone": true,
  "returnMessage": "Success",
  "data": [
    { "status": "Open", "count": 45, "stageOrder": 1 },
    { "status": "InProgress", "count": 28, "stageOrder": 2 },
    { "status": "Resolved", "count": 18, "stageOrder": 3 },
    { "status": "Closed", "count": 120, "stageOrder": 4 }
  ]
}
```

**UI Widget**: Funnel Chart (ordered by stageOrder)

---

#### 2.3 Get At-Risk Students (PAGINATED)

**Endpoint**: `GET /InstituteDashboard/AtRiskStudents`

**Query Parameters**:
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `page` | int | No | 1 | Page number |
| `pageSize` | int | No | 20 | Items per page (max: 100) |
| `gpaThreshold` | decimal | No | 2.5 | GPA risk threshold |
| `absenceThreshold` | int | No | 5 | Absence count threshold |

**Request Example**:

```javascript
GET /InstituteDashboard/AtRiskStudents?page=1&pageSize=20&gpaThreshold=2.5
```

**Response Data Structure**:

```typescript
interface AtRiskStudentDto {
  personId: number;
  studentName: string;
  nationalId: string;
  academicLevel: string | null;
  section: string | null;
  cumulativeGpa: number;
  absenceCount: number;
  riskLevel: "Critical" | "Warning" | "Monitor";
}

interface PaginationMetaDto {
  currentPage: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

interface AtRiskStudentsResponseDto {
  students: AtRiskStudentDto[];
  meta: PaginationMetaDto;
}
```

**Response Example**:

```json
{
  "isDone": true,
  "returnMessage": "Success",
  "data": {
    "students": [
      {
        "personId": 1234,
        "studentName": "Ahmed Mohamed Ali",
        "nationalId": "29801011234567",
        "academicLevel": "Second Year",
        "section": "Section A",
        "cumulativeGpa": 1.85,
        "absenceCount": 12,
        "riskLevel": "Critical"
      }
    ],
    "meta": {
      "currentPage": 1,
      "pageSize": 20,
      "totalCount": 87,
      "totalPages": 5
    }
  }
}
```

**UI Widget**: Data Table with Pagination Controls

**Table Columns**:

- Student Name (clickable → navigate to profile)
- National ID
- Academic Level
- GPA (highlighted if < 2.0 in red)
- Absences (last 30 days)
- Risk Badge (Critical=red, Warning=orange, Monitor=yellow)

**Pagination UI**:

- Previous/Next buttons
- Page number selector
- "Showing X-Y of Z students"

---

#### 2.4 Get Top Courses

**Endpoint**: `GET /InstituteDashboard/TopCourses`

**Query Parameters**:
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `semesterId` | int | **Yes** | - | Semester ID (required) |

**Response Data Structure**:

```typescript
interface TopCourseDto {
  courseId: number;
  courseName: string;
  courseCode: string;
  enrollmentCount: number;
}

type TopCoursesResponse = TopCourseDto[];
```

**Response Example**:

```json
{
  "isDone": true,
  "returnMessage": "Success",
  "data": [
    {
      "courseId": 101,
      "courseName": "Military Strategy",
      "courseCode": "MIL301",
      "enrollmentCount": 340
    },
    {
      "courseId": 205,
      "courseName": "Arabic Literature",
      "courseCode": "ARA201",
      "enrollmentCount": 315
    }
  ]
}
```

**UI Widget**: Horizontal Bar Chart (top 10)

---

#### 2.5 Get Recent Incidents (PAGINATED)

**Endpoint**: `GET /InstituteDashboard/RecentIncidents`

**Query Parameters**:
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `page` | int | No | 1 | Page number |
| `pageSize` | int | No | 15 | Items per page (max: 50) |
| `startDate` | DateTime | No | 30 days ago | Start date |

**Response Data Structure**:

```typescript
interface RecentIncidentDto {
  incidentId: number;
  incidentDate: string; // DateOnly format: "2026-02-01"
  incidentType: string | null;
  location: string | null;
  status: string; // "Open", "InProgress", "Resolved", "Closed"
  involvedStudentsCount: number;
  daysOpen: number | null; // null if closed
}

interface RecentIncidentsResponseDto {
  incidents: RecentIncidentDto[];
  meta: PaginationMetaDto;
}
```

**Response Example**:

```json
{
  "isDone": true,
  "returnMessage": "Success",
  "data": {
    "incidents": [
      {
        "incidentId": 567,
        "incidentDate": "2026-02-10",
        "incidentType": "Uniform Violation",
        "location": "Main Hall",
        "status": "Open",
        "involvedStudentsCount": 2,
        "daysOpen": 1
      }
    ],
    "meta": {
      "currentPage": 1,
      "pageSize": 15,
      "totalCount": 45,
      "totalPages": 3
    }
  }
}
```

**UI Widget**: Timeline Table with Pagination

---

### 3. Audit Dashboard Endpoints

#### 3.1 Get Activity Heatmap

**Endpoint**: `GET /AuditDashboard/ActivityHeatmap`

**Query Parameters**:
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `days` | int | No | 90 | Number of days |

**Response Data Structure**:

```typescript
interface ActivityHeatmapDto {
  date: string; // DateOnly format: "2026-02-11"
  activityCount: number;
}

type ActivityHeatmapResponse = ActivityHeatmapDto[];
```

**Response Example**:

```json
{
  "isDone": true,
  "returnMessage": "Success",
  "data": [
    { "date": "2025-11-13", "activityCount": 234 },
    { "date": "2025-11-14", "activityCount": 189 },
    { "date": "2025-11-15", "activityCount": 412 }
  ]
}
```

**UI Widget**: Calendar Heatmap (similar to GitHub contribution graph)

---

#### 3.2 Get Integrity Alerts

**Endpoint**: `GET /AuditDashboard/IntegrityAlerts`

**Query Parameters**:
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `semesterId` | int | No | null | Semester filter |

**Response Data Structure**:

```typescript
interface IntegrityAlertDto {
  alertType: string; // "Students Without GPA", "Orphaned Persons", etc.
  count: number;
  severity: "Critical" | "Warning" | "Info";
  description: string | null;
}

interface IntegrityAlertsDto {
  alerts: IntegrityAlertDto[];
}
```

**Response Example**:

```json
{
  "isDone": true,
  "returnMessage": "Success",
  "data": {
    "alerts": [
      {
        "alertType": "Students Without GPA",
        "count": 23,
        "severity": "Warning",
        "description": "Students enrolled but missing GPA records for current semester"
      },
      {
        "alertType": "Duplicate National IDs",
        "count": 2,
        "severity": "Critical",
        "description": "National IDs assigned to multiple persons"
      }
    ]
  }
}
```

**UI Widget**: Alert Cards (color-coded by severity)

---

#### 3.3 Get Audit Activity

**Endpoint**: `GET /AuditDashboard/AuditActivity`

**Query Parameters**:
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `weeks` | int | No | 12 | Number of weeks |

**Response Data Structure**:

```typescript
interface AuditActivityDto {
  weekNumber: number; // 1-12
  tableName: string; // "Persons", "StudentGpas"
  action: string; // "Create", "Update", "Delete"
  changeCount: number;
}

type AuditActivityResponse = AuditActivityDto[];
```

**Response Example**:

```json
{
  "isDone": true,
  "returnMessage": "Success",
  "data": [
    {
      "weekNumber": 1,
      "tableName": "Persons",
      "action": "Create",
      "changeCount": 45
    },
    {
      "weekNumber": 1,
      "tableName": "Persons",
      "action": "Update",
      "changeCount": 120
    },
    {
      "weekNumber": 1,
      "tableName": "StudentGpas",
      "action": "Create",
      "changeCount": 230
    }
  ]
}
```

**UI Widget**: Stacked Bar Chart (X-axis: weekNumber, Y-axis: changeCount, stacks by action)

---

#### 3.4 Get User Activity (PAGINATED)

**Endpoint**: `GET /AuditDashboard/UserActivity`

**Query Parameters**:
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `page` | int | No | 1 | Page number |
| `pageSize` | int | No | 20 | Items per page (max: 100) |
| `days` | int | No | 30 | Number of days |

**Response Data Structure**:

```typescript
interface UserActivityDto {
  userId: string;
  userName: string;
  totalActions: number;
  creates: number;
  updates: number;
  deletes: number;
  mostEditedEntity: string | null;
}

interface UserActivityResponseDto {
  users: UserActivityDto[];
  meta: PaginationMetaDto;
}
```

**Response Example**:

```json
{
  "isDone": true,
  "returnMessage": "Success",
  "data": {
    "users": [
      {
        "userId": "123",
        "userName": "Admin User",
        "totalActions": 542,
        "creates": 120,
        "updates": 380,
        "deletes": 42,
        "mostEditedEntity": "StudentGpas"
      }
    ],
    "meta": {
      "currentPage": 1,
      "pageSize": 20,
      "totalCount": 45,
      "totalPages": 3
    }
  }
}
```

**UI Widget**: Leaderboard Table with Pagination

---

#### 3.5 Get Compliance Report

**Endpoint**: `GET /AuditDashboard/ComplianceReport`

**Query Parameters**:
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `semesterId` | int | No | null | Semester filter |

**Response Data Structure**:

```typescript
interface ComplianceDetailDto {
  totalCount: number;
  compliantCount: number;
  complianceRate: number; // percentage
  notes: string | null;
}

interface ComplianceReportDto {
  dataCompletenessScore: number;
  incidentResolutionSlaRate: number;
  documentComplianceRate: number;
  auditTrailCompletenessRate: number;
  dataCompleteness: ComplianceDetailDto;
  incidentResolution: ComplianceDetailDto;
  documentCompliance: ComplianceDetailDto;
}
```

**Response Example**:

```json
{
  "isDone": true,
  "returnMessage": "Success",
  "data": {
    "dataCompletenessScore": 94.5,
    "incidentResolutionSlaRate": 78.3,
    "documentComplianceRate": 88.7,
    "auditTrailCompletenessRate": 85.0,
    "dataCompleteness": {
      "totalCount": 1250,
      "compliantCount": 1181,
      "complianceRate": 94.5,
      "notes": "Students with all required fields filled"
    },
    "incidentResolution": {
      "totalCount": 120,
      "compliantCount": 94,
      "complianceRate": 78.3,
      "notes": "Incidents resolved within 7 days"
    },
    "documentCompliance": {
      "totalCount": 1250,
      "compliantCount": 1109,
      "complianceRate": 88.7,
      "notes": "Students with at least one attachment"
    }
  }
}
```

**UI Widget**: Progress Bars/Radial Charts + Detail Cards

---

## Data Flow & Integration

### 1. Fetching Data Pattern

**Recommended Approach**: Create a dedicated service/hook for each dashboard

```typescript
// services/adminDashboardService.ts
import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_URL;

export const adminDashboardService = {
  async getKPIs(universityId?: number, semesterId?: number) {
    const response = await axios.get(`${BASE_URL}/AdminDashboard/KPIs`, {
      params: { universityId, semesterId },
    });
    return response.data;
  },

  async getEnrollmentTrend(
    startDate?: string,
    endDate?: string,
    universityId?: number,
  ) {
    const response = await axios.get(
      `${BASE_URL}/AdminDashboard/EnrollmentTrend`,
      {
        params: { startDate, endDate, universityId },
      },
    );
    return response.data;
  },

  // ... other endpoints
};
```

### 2. React Hook Example (with React Query)

```typescript
// hooks/useAdminDashboard.ts
import { useQuery } from "@tanstack/react-query";
import { adminDashboardService } from "../services/adminDashboardService";

export function useAdminKPIs(universityId?: number, semesterId?: number) {
  return useQuery({
    queryKey: ["admin-kpis", universityId, semesterId],
    queryFn: () => adminDashboardService.getKPIs(universityId, semesterId),
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });
}

export function useEnrollmentTrend(
  startDate?: string,
  endDate?: string,
  universityId?: number,
) {
  return useQuery({
    queryKey: ["enrollment-trend", startDate, endDate, universityId],
    queryFn: () =>
      adminDashboardService.getEnrollmentTrend(
        startDate,
        endDate,
        universityId,
      ),
  });
}
```

### 3. Component Usage Example

```tsx
// pages/AdminDashboard.tsx
import { useAdminKPIs, useEnrollmentTrend } from "../hooks/useAdminDashboard";

export function AdminDashboard() {
  const [semesterId, setSemesterId] = useState<number | undefined>(5);

  const {
    data: kpisData,
    isLoading: kpisLoading,
    error: kpisError,
  } = useAdminKPIs(undefined, semesterId);
  const { data: trendData, isLoading: trendLoading } = useEnrollmentTrend();

  if (kpisLoading) return <LoadingSpinner />;
  if (kpisError) return <ErrorAlert message="Failed to load KPIs" />;

  return (
    <div className="dashboard-container">
      <DashboardHeader title="Admin Dashboard" />

      <div className="dashboard-filters">
        <SemesterSelector value={semesterId} onChange={setSemesterId} />
      </div>

      <div className="dashboard-grid">
        <KPICards data={kpisData.data} />
        <EnrollmentTrendChart data={trendData?.data} loading={trendLoading} />
        {/* ... other widgets */}
      </div>
    </div>
  );
}
```

### 4. Pagination Handling

For paginated endpoints (At-Risk Students, Recent Incidents, User Activity):

```tsx
// components/AtRiskStudentsTable.tsx
import { useState } from "react";
import { useAtRiskStudents } from "../hooks/useInstituteDashboard";

export function AtRiskStudentsTable() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const { data, isLoading } = useAtRiskStudents(page, pageSize);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  if (isLoading) return <TableSkeleton />;

  return (
    <div>
      <table>
        <thead>
          <tr>
            <th>Student Name</th>
            <th>National ID</th>
            <th>GPA</th>
            <th>Absences</th>
            <th>Risk Level</th>
          </tr>
        </thead>
        <tbody>
          {data.data.students.map((student) => (
            <tr key={student.personId}>
              <td>{student.studentName}</td>
              <td>{student.nationalId}</td>
              <td className={student.cumulativeGpa < 2.0 ? "text-danger" : ""}>
                {student.cumulativeGpa}
              </td>
              <td>{student.absenceCount}</td>
              <td>
                <RiskBadge level={student.riskLevel} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Pagination
        currentPage={data.data.meta.currentPage}
        totalPages={data.data.meta.totalPages}
        onPageChange={handlePageChange}
      />
    </div>
  );
}
```

---

## UI/UX Implementation Guide

### Widget Specifications

#### 1. KPI Cards (Admin Dashboard)

**Layout**: 3 columns on desktop, 2 on tablet, 1 on mobile

**Card Structure**:

```
┌─────────────────────┐
│  Icon   Title       │
│                     │
│    1,250            │  ← Large number
│                     │
│  ↑ 3.5%             │  ← Change indicator (green/red)
└─────────────────────┘
```

**Fields to Display**:

- Total Active Students (with % change)
- Total Staff
- Total Instructors
- Average GPA (e.g., "3.24 / 4.00")
- Current Enrollments
- Active Incidents (with severity color)

---

#### 2. Line Chart (Enrollment Trend)

**Library**: Chart.js, Recharts, or Apache ECharts

**Features**:

- X-axis: Month labels (e.g., "Jan 2025")
- Y-axis: Student count
- Tooltip on hover showing exact numbers
- Optional: Add comparison line for previous year

**Configuration**:

```typescript
{
  xAxis: data.map(point => point.monthLabel),
  yAxis: data.map(point => point.studentCount),
  smooth: true,
  fill: true, // Area chart
  colors: ['#3b82f6']
}
```

---

#### 3. Histogram (GPA Distribution)

**Chart Type**: Vertical Bar Chart

**Features**:

- X-axis: GPA ranges (e.g., "0.0-0.5", "3.5-4.0")
- Y-axis: Student count
- Bar colors: Gradient from red (low GPA) to green (high GPA)

---

#### 4. Pie Charts (Demographics)

**Layout**: 2 pie charts side-by-side

**Features**:

- Show percentages on hover
- Legend below chart
- Use accessible color palette

**Gender Colors**: Blue (Male), Pink (Female)  
**Military Colors**: Military Green, Light Gray (Civilian)

---

#### 5. Data Tables with Pagination

**Features**:

- Sortable columns (click header to sort)
- Search/filter bar above table
- Pagination controls below table
- Row highlighting on hover
- Clickable rows (navigate to detail page)

**Pagination Component**:

```
[Previous] [1] [2] [3] ... [10] [Next]
Showing 1-20 of 187 students
```

---

#### 6. Gauge Chart (Attendance Rate)

**Library**: Recharts (RadialBarChart) or ECharts

**Configuration**:

- Range: 0-100%
- Color zones:
  - 0-60%: Red
  - 60-80%: Yellow
  - 80-100%: Green
- Display large percentage in center

---

#### 7. Funnel Chart (Incident Status)

**Library**: Apache ECharts or custom SVG

**Stages** (top to bottom):

1. Open (widest)
2. In Progress
3. Resolved
4. Closed (narrowest)

Show count and percentage at each stage.

---

#### 8. Calendar Heatmap (Activity)

**Library**: react-calendar-heatmap or custom component

**Features**:

- Similar to GitHub contributions graph
- Color intensity based on activity count
- Tooltip showing date and exact count
- Navigate backward/forward by month

**Color Scale**:

- 0 activities: Light gray (#ebedf0)
- 1-10: Light blue (#c6e48b)
- 11-20: Medium blue (#7bc96f)
- 21-50: Dark blue (#239a3b)
- 50+: Darkest blue (#196127)

---

#### 9. Alert Cards (Integrity Alerts)

**Card Structure**:

```
┌─────────────────────────────────┐
│  ⚠️  Students Without GPA       │
│                                 │
│  Count: 23                      │
│  Severity: Warning              │
│  Description: Students enrolled │
│  but missing GPA records...     │
└─────────────────────────────────┘
```

**Color Coding by Severity**:

- Critical: Red border (#dc2626)
- Warning: Orange border (#f59e0b)
- Info: Blue border (#3b82f6)

---

### Dashboard Header & Filters

Every dashboard should have a header with:

1. **Title**: "Admin Dashboard", "Institute Dashboard", "Audit Dashboard"
2. **Global Filters** (optional):
   - University selector (dropdown)
   - Semester selector (dropdown)
   - Date range picker (for time-based widgets)
3. **Refresh Button**: Manual refresh all widgets
4. **Export Button**: Download dashboard as PDF (future enhancement)

**Example Header**:

```tsx
<div className="dashboard-header">
  <h1>Admin Dashboard</h1>
  <div className="dashboard-filters">
    <UniversitySelect value={universityId} onChange={setUniversityId} />
    <SemesterSelect value={semesterId} onChange={setSemesterId} />
    <button onClick={refetchAll}>↻ Refresh</button>
  </div>
</div>
```

---

## Error Handling & Loading States

### 1. Loading States

**Widget-Level Skeletons**: Show skeleton loaders while each widget loads independently

```tsx
{
  isLoading ? <KPICardSkeleton /> : <KPICards data={data} />;
}
```

**Full Page Loader**: Only for initial dashboard load

---

### 2. Error Handling

**Error Types**:

- Network errors (timeout, no internet)
- API errors (400, 404, 500)
- Data validation errors (empty datasets)

**Error Display**:

```tsx
{
  error ? (
    <ErrorAlert
      title="Failed to load KPIs"
      message={error.message}
      retry={() => refetch()}
    />
  ) : (
    <KPICards data={data} />
  );
}
```

**Error Alert Component**:

```
┌─────────────────────────────┐
│  ❌ Failed to load KPIs     │
│                             │
│  Internal server error.     │
│  Please try again.          │
│                             │
│  [Retry]                    │
└─────────────────────────────┘
```

---

### 3. Empty States

Handle cases where API returns empty data:

```tsx
{
  data.length === 0 ? (
    <EmptyState
      icon="📊"
      message="No enrollment data available for this period"
    />
  ) : (
    <EnrollmentChart data={data} />
  );
}
```

---

## Recommended Libraries

### Charting Libraries

| Library                    | Best For                              | License    |
| -------------------------- | ------------------------------------- | ---------- |
| **Recharts**               | Simple, React-first charts            | MIT        |
| **Chart.js**               | Wide variety of chart types           | MIT        |
| **Apache ECharts**         | Advanced features (heatmaps, funnels) | Apache 2.0 |
| **react-calendar-heatmap** | GitHub-style heatmaps                 | MIT        |

### Data Fetching

- **TanStack Query (React Query)**: Caching, refetching, pagination
- **SWR**: Lightweight alternative to React Query
- **Axios**: HTTP client for API calls

### UI Components

- **Ant Design** or **Material-UI**: Pre-built table, pagination, datepicker components
- **Headless UI**: Unstyled accessible components
- **Shadcn/ui**: Tailwind-based component library

### Date Handling

- **date-fns** or **Day.js**: Date formatting and manipulation

---

## Navigation Flow

### Recommended Route Structure

```
/dashboards
  ├── /admin              → Admin Dashboard
  ├── /institute          → Institute Dashboard
  └── /audit              → Audit Dashboard
```

### Dashboard Navigation Menu

Create a tabbed navigation or sidebar:

```
┌──────────────────────────────┐
│  Dashboards                  │
├──────────────────────────────┤
│  → Admin                     │  ← Active
│    Institute                 │
│    Audit                     │
└──────────────────────────────┘
```

### Click Actions

**From At-Risk Students Table**:

- Click student row → Navigate to `/students/{personId}` (student detail page)

**From Top Courses**:

- Click course → Navigate to `/courses/{courseId}` (course detail page)

**From Recent Incidents**:

- Click incident → Navigate to `/discipline/incidents/{incidentId}` (incident detail page)

---

## Testing Recommendations

### 1. Component Testing

Test each widget component individually:

- KPI Cards render with correct data
- Charts display correctly with mock data
- Pagination controls work
- Error states display properly

### 2. Integration Testing

Test API integration:

- Mock API responses
- Test loading states
- Test error handling
- Verify correct query parameters are sent

### 3. E2E Testing

Test full dashboard flow:

- Navigate between dashboards
- Apply filters and verify widget updates
- Pagination functionality
- Click interactions (drill-down navigation)

---

## Performance Optimization

### 1. Lazy Loading

Load dashboard components only when needed:

```tsx
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const InstituteDashboard = lazy(() => import("./pages/InstituteDashboard"));
const AuditDashboard = lazy(() => import("./pages/AuditDashboard"));
```

### 2. Memoization

Memoize expensive chart components:

```tsx
const MemoizedChart = memo(EnrollmentTrendChart);
```

### 3. Virtual Scrolling

For large tables (e.g., At-Risk Students with 500+ rows), use virtual scrolling:

- **react-window** or **react-virtual**

### 4. Debounced Filters

Debounce filter inputs to avoid excessive API calls:

```tsx
const debouncedSetSemester = useMemo(
  () => debounce((value) => setSemesterId(value), 500),
  [],
);
```

---

## Summary Checklist

Before starting frontend implementation, ensure you have:

- [ ] Set up API base URL and authentication headers
- [ ] Created service files for each dashboard (`adminDashboardService.ts`, etc.)
- [ ] Installed charting libraries (Recharts, ECharts, etc.)
- [ ] Set up React Query or SWR for data fetching
- [ ] Created reusable components (LoadingSpinner, ErrorAlert, Pagination)
- [ ] Designed responsive grid layouts for each dashboard
- [ ] Implemented error handling and loading states
- [ ] Created TypeScript interfaces for all DTOs
- [ ] Set up routing for 3 dashboard pages
- [ ] Tested API endpoints using Postman/Insomnia

---

## Support & Questions

For backend API issues or questions:

- Check [walkthrough.md](file:///C:/Users/elmoh/.gemini/antigravity/brain/d2f2f2f6-9367-475f-87b7-f061db16c1ad/walkthrough.md) for implementation details
- Review [implementation_plan.md](file:///C:/Users/elmoh/.gemini/antigravity/brain/d2f2f2f6-9367-475f-87b7-f061db16c1ad/implementation_plan.md) for database queries and DTOs
- Contact backend team for endpoint clarifications

**Happy coding! 🚀**
