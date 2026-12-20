import { PrismaClient, RequestCategory, RequestSeverity, RequestStatus, UserRole, WorkOrderStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function seedWards() {
  const wards = [
    {
      code: 'WARD-01',
      name: 'Civic Center & Tenderloin',
      district: 'Central District',
      wkt: 'POLYGON((-122.425 37.770, -122.405 37.770, -122.405 37.788, -122.425 37.788, -122.425 37.770))',
    },
    {
      code: 'WARD-02',
      name: 'Mission & Valencia Corridor',
      district: 'South-Central District',
      wkt: 'POLYGON((-122.430 37.748, -122.405 37.748, -122.405 37.770, -122.430 37.770, -122.430 37.748))',
    },
    {
      code: 'WARD-03',
      name: 'Embarcadero & SoMa Waterfront',
      district: 'East Bayfront',
      wkt: 'POLYGON((-122.405 37.768, -122.385 37.768, -122.385 37.795, -122.405 37.795, -122.405 37.768))',
    },
    {
      code: 'WARD-04',
      name: 'Marina & Pacific Heights',
      district: 'Northern District',
      wkt: 'POLYGON((-122.448 37.788, -122.415 37.788, -122.415 37.808, -122.448 37.808, -122.448 37.788))',
    },
  ];

  for (const w of wards) {
    const ward = await prisma.ward.upsert({
      where: { code: w.code },
      update: { name: w.name, district: w.district },
      create: { code: w.code, name: w.name, district: w.district },
    });
    await prisma.$executeRaw`
      UPDATE "Ward"
      SET boundary = ST_GeomFromText(${w.wkt}, 4326)
      WHERE id = ${ward.id}
    `;
  }
}

async function main() {
  const departmentsData = [
    { code: RequestCategory.ROADS, name: 'Roads & Transportation', description: 'Potholes, curbs, signage, and stormwater grates', slaDefaultHours: 48, escalationEmail: 'roads-escalations@civicos.gov' },
    { code: RequestCategory.WATER, name: 'Water & Sanitation', description: 'Hydrants, main leaks, and sewer backups', slaDefaultHours: 24, escalationEmail: 'water-escalations@civicos.gov' },
    { code: RequestCategory.LIGHTING, name: 'Street Lighting & Power', description: 'Streetlamps, signal outages, and electrical hazards', slaDefaultHours: 36, escalationEmail: 'lighting-escalations@civicos.gov' },
    { code: RequestCategory.WASTE, name: 'Waste & Street Cleaning', description: 'Illegal dumping, overflowing bins, and hazardous litter', slaDefaultHours: 24, escalationEmail: 'waste-escalations@civicos.gov' },
    { code: RequestCategory.PARKS, name: 'Parks & Urban Forestry', description: 'Downed trees, playground hazards, and irrigation', slaDefaultHours: 72, escalationEmail: 'parks-escalations@civicos.gov' },
  ];

  for (const d of departmentsData) {
    await prisma.department.upsert({ where: { code: d.code }, update: d, create: d });
  }

  await seedWards();
  const roadsDept = await prisma.department.findUniqueOrThrow({ where: { code: RequestCategory.ROADS } });
  const waterDept = await prisma.department.findUniqueOrThrow({ where: { code: RequestCategory.WATER } });
  const lightingDept = await prisma.department.findUniqueOrThrow({ where: { code: RequestCategory.LIGHTING } });
  const passwordHash = await bcrypt.hash('CivicOS!2026', 10);

  const users = [
    { email: 'admin@civicos.gov', fullName: 'Elena Vance (City Admin)', role: UserRole.ADMIN, departmentId: null },
    { email: 'triage@civicos.gov', fullName: 'Marcus Chen (Central Triage)', role: UserRole.TRIAGE_OFFICER, departmentId: null },
    { email: 'supervisor.roads@civicos.gov', fullName: 'Priya Nair (Roads Supervisor)', role: UserRole.DEPT_SUPERVISOR, departmentId: roadsDept.id },
    { email: 'contractor.apex@civicos.gov', fullName: 'Apex Civic Contractors', role: UserRole.CONTRACTOR, departmentId: roadsDept.id },
    { email: 'citizen@civicos.gov', fullName: 'Jordan Rivera (Resident)', role: UserRole.CITIZEN, departmentId: null },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: { fullName: u.fullName, role: u.role, departmentId: u.departmentId },
      create: { ...u, passwordHash },
    });
  }

  const count = await prisma.serviceRequest.count();
  if (count > 0) return;

  const triage = await prisma.user.findUniqueOrThrow({ where: { email: 'triage@civicos.gov' } });
  const contractor = await prisma.user.findUniqueOrThrow({ where: { email: 'contractor.apex@civicos.gov' } });
  const ward1 = await prisma.ward.findUniqueOrThrow({ where: { code: 'WARD-01' } });
  const ward2 = await prisma.ward.findUniqueOrThrow({ where: { code: 'WARD-02' } });
  const now = Date.now();

  const req1 = await prisma.serviceRequest.create({
    data: {
      trackingCode: 'CIV-2026-0001',
      title: 'Deep pothole damaging bus lane on Market & 7th',
      description: 'Approx 60cm wide asphalt collapse near southbound transit stop.',
      category: RequestCategory.ROADS,
      severity: RequestSeverity.HIGH,
      status: RequestStatus.ASSIGNED,
      latitude: 37.7785,
      longitude: -122.4135,
      address: '1095 Market St',
      wardId: ward1.id,
      departmentId: roadsDept.id,
      reporterName: 'Jordan Rivera',
      reporterEmail: 'jordan@example.org',
      slaDueAt: new Date(now + 18 * 3600000),
    },
  });

  await prisma.workOrder.create({
    data: {
      requestId: req1.id,
      contractorId: contractor.id,
      assignedById: triage.id,
      status: WorkOrderStatus.ON_SITE,
      instructions: 'Mill damaged asphalt, compact base aggregate, and hot-patch before peak commute.',
      scheduledDate: new Date(now + 4 * 3600000),
    },
  });

  const req2 = await prisma.serviceRequest.create({
    data: {
      trackingCode: 'CIV-2026-0002',
      title: 'Pressurized water main leak at 16th & Valencia',
      description: 'Steady water surfacing through curb seam and pooling near crosswalk.',
      category: RequestCategory.WATER,
      severity: RequestSeverity.CRITICAL,
      status: RequestStatus.ESCALATED,
      latitude: 37.7648,
      longitude: -122.4219,
      address: '500 Valencia St',
      wardId: ward2.id,
      departmentId: waterDept.id,
      reporterName: 'Samira Al-Mansoor',
      reporterEmail: 'samira@example.org',
      slaDueAt: new Date(now - 2 * 3600000),
      escalationLevel: 1,
      escalatedAt: new Date(now - 3600000),
    },
  });

  await prisma.serviceRequest.create({
    data: {
      trackingCode: 'CIV-2026-0003',
      title: 'Three consecutive streetlights out near Civic Plaza',
      description: 'Dark pedestrian crossing creating night visibility hazard.',
      category: RequestCategory.LIGHTING,
      severity: RequestSeverity.MEDIUM,
      status: RequestStatus.RESOLVED,
      latitude: 37.7792,
      longitude: -122.4182,
      address: '355 McAllister St',
      wardId: ward1.id,
      departmentId: lightingDept.id,
      reporterName: 'David Kim',
      reporterEmail: 'dkim@example.org',
      slaDueAt: new Date(now + 12 * 3600000),
      resolvedAt: new Date(now - 4 * 3600000),
    },
  });

  await prisma.caseEvent.createMany({
    data: [
      { requestId: req1.id, actorRole: 'CITIZEN', eventType: 'CREATED', summary: 'Request submitted and auto-routed to Roads & Transportation', isPublic: true },
      { requestId: req1.id, actorId: triage.id, actorRole: 'TRIAGE_OFFICER', eventType: 'CONTRACTOR_ASSIGNED', summary: 'Assigned to Apex Civic Contractors', isPublic: true },
      { requestId: req2.id, actorRole: 'SYSTEM_SLA', eventType: 'SLA_ESCALATED', summary: 'SLA timer breached; escalated to level 1 (Water & Sanitation)', isPublic: true },
    ],
  });

  for (const r of [req1, req2]) {
    await prisma.$executeRaw`
      UPDATE "ServiceRequest"
      SET location = ST_SetSRID(ST_MakePoint(${r.longitude}, ${r.latitude}), 4326)
      WHERE id = ${r.id}
    `;
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
