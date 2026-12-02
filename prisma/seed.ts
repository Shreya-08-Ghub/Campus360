import {
  PrismaClient,
  Role,
  LostAndFoundType,
  LostAndFoundStatus,
  TicketUrgency,
  TicketStatus,
  FriendRequestStatus,
  PostTag,
  ResourceType,
  ListingType,
  ItemStatus,
  MentorshipRequestType,
  MentorshipRequestStatus,
} from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Campus 360 Database Seeding...');

  // 1. Seed Demo Users
  console.log('Seeding Demo Users...');

  const aarav = await prisma.user.upsert({
    where: { collegeEmail: 'aarav@college.edu' },
    update: {
      name: 'Aarav Sharma',
      role: Role.STUDENT,
      department: 'Computer Science',
      year: 3,
      skills: 'React, Python, UI/UX',
      lookingForTeam: true,
      bio: 'Junior CS student passionate about full-stack web development, hackathons, and design systems.',
    },
    create: {
      name: 'Aarav Sharma',
      collegeEmail: 'aarav@college.edu',
      role: Role.STUDENT,
      department: 'Computer Science',
      year: 3,
      skills: 'React, Python, UI/UX',
      lookingForTeam: true,
      bio: 'Junior CS student passionate about full-stack web development, hackathons, and design systems.',
    },
  });

  const priya = await prisma.user.upsert({
    where: { collegeEmail: 'priya@college.edu' },
    update: {
      name: 'Priya Nair',
      role: Role.STUDENT,
      department: 'Computer Science',
      year: 4,
      skills: 'System Design, AI/ML, Placement Prep, Python',
      lookingForTeam: false,
      isAvailableMentor: true,
      mentorTopics: 'System Design, Placement Prep, AI/ML',
      bio: 'Senior Year CS student & Peer Mentor. Ex-SDE Intern. Happy to help juniors with coding rounds and mock interviews.',
    },
    create: {
      name: 'Priya Nair',
      collegeEmail: 'priya@college.edu',
      role: Role.STUDENT,
      department: 'Computer Science',
      year: 4,
      skills: 'System Design, AI/ML, Placement Prep, Python',
      lookingForTeam: false,
      isAvailableMentor: true,
      mentorTopics: 'System Design, Placement Prep, AI/ML',
      bio: 'Senior Year CS student & Peer Mentor. Ex-SDE Intern. Happy to help juniors with coding rounds and mock interviews.',
    },
  });

  const ananya = await prisma.user.upsert({
    where: { collegeEmail: 'ananya@college.edu' },
    update: {
      name: 'Ananya Patel',
      role: Role.STUDENT,
      department: 'Information Technology',
      year: 2,
      skills: 'Figma, UI/UX, Flutter, Tailwind CSS',
      lookingForTeam: true,
      isAvailableMentor: false,
      bio: 'Sophomore IT student passionate about mobile app design, wireframing, and micro-interactions.',
    },
    create: {
      name: 'Ananya Patel',
      collegeEmail: 'ananya@college.edu',
      role: Role.STUDENT,
      department: 'Information Technology',
      year: 2,
      skills: 'Figma, UI/UX, Flutter, Tailwind CSS',
      lookingForTeam: true,
      isAvailableMentor: false,
      bio: 'Sophomore IT student passionate about mobile app design, wireframing, and micro-interactions.',
    },
  });

  const rohan = await prisma.user.upsert({
    where: { collegeEmail: 'rohan.mech@college.edu' },
    update: {
      name: 'Rohan Verma',
      role: Role.STUDENT,
      department: 'Mechanical Engineering',
      year: 3,
      skills: 'SolidWorks, ROS, Embedded C++, Robotics, 3D Printing',
      lookingForTeam: true,
      isAvailableMentor: true,
      mentorTopics: 'CAD Modelling, Robotics Club, Hardware Prototyping',
      bio: 'Junior Mechanical engineer lead at University Robotics Club. Building autonomous ground vehicles.',
    },
    create: {
      name: 'Rohan Verma',
      collegeEmail: 'rohan.mech@college.edu',
      role: Role.STUDENT,
      department: 'Mechanical Engineering',
      year: 3,
      skills: 'SolidWorks, ROS, Embedded C++, Robotics, 3D Printing',
      lookingForTeam: true,
      isAvailableMentor: true,
      mentorTopics: 'CAD Modelling, Robotics Club, Hardware Prototyping',
      bio: 'Junior Mechanical engineer lead at University Robotics Club. Building autonomous ground vehicles.',
    },
  });

  const hod = await prisma.user.upsert({
    where: { collegeEmail: 'hod.cs@college.edu' },
    update: {
      name: 'Dr. Rajesh Kulkarni',
      role: Role.HOD,
      department: 'Computer Science',
      year: null,
      skills: 'Cloud Architectures, Department Governance, Research Ethics',
      lookingForTeam: false,
      bio: 'Head of Computer Science & Engineering Department. Office hours: 2 PM - 4 PM on weekdays.',
    },
    create: {
      name: 'Dr. Rajesh Kulkarni',
      collegeEmail: 'hod.cs@college.edu',
      role: Role.HOD,
      department: 'Computer Science',
      year: null,
      skills: 'Cloud Architectures, Department Governance, Research Ethics',
      lookingForTeam: false,
      bio: 'Head of Computer Science & Engineering Department. Office hours: 2 PM - 4 PM on weekdays.',
    },
  });

  console.log(`✅ Demo users created:`);
  console.log(`   - Student: ${aarav.name} (${aarav.collegeEmail})`);
  console.log(`   - Senior Mentor: ${priya.name} (${priya.collegeEmail})`);
  console.log(`   - HOD: ${hod.name} (${hod.collegeEmail})`);

  // Clean module tables to avoid duplicates when re-seeding
  await prisma.mentorshipRequest.deleteMany({});
  await prisma.postComment.deleteMany({});
  await prisma.postUpvote.deleteMany({});
  await prisma.friendRequest.deleteMany({});
  await prisma.lostAndFound.deleteMany({});
  await prisma.maintenanceTicket.deleteMany({});
  await prisma.post.deleteMany({});
  await prisma.studyResource.deleteMany({});
  await prisma.marketplaceItem.deleteMany({});

  // 2. Seed Lost & Found
  await prisma.lostAndFound.createMany({
    data: [
      {
        type: LostAndFoundType.LOST,
        title: 'Dell 65W USB-C Laptop Charger',
        description: 'Left near desk 14 on 2nd floor library reading room yesterday evening. Has blue cable organizer velcro strap.',
        category: 'Electronics',
        location: 'Central Library 2nd Floor',
        imageUrl: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&auto=format&fit=crop&q=60',
        status: LostAndFoundStatus.OPEN,
        authorId: aarav.id,
      },
      {
        type: LostAndFoundType.FOUND,
        title: 'Titan Watch with Brown Leather Strap',
        description: 'Found in the lecture hall under desk row 3 after the afternoon DBMS lecture. In clean working condition.',
        category: 'Accessories',
        location: 'Main Academic Block - LH-102',
        imageUrl: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=600&auto=format&fit=crop&q=60',
        securityQuestion: 'What initials are engraved on the back of the dial casing?',
        securityAnswer: 'rk',
        status: LostAndFoundStatus.OPEN,
        authorId: priya.id,
      },
      {
        type: LostAndFoundType.FOUND,
        title: 'College ID Card & Metro Pass in Blue Lanyard',
        description: 'Handed in at the department reception. Found on the pathway near canteen.',
        category: 'ID Card / Wallet',
        location: 'Admin Block - CS HOD Office',
        securityQuestion: 'What 4-digit roll number suffix is printed on the tag?',
        securityAnswer: '4092',
        status: LostAndFoundStatus.CLAIMED,
        authorId: hod.id,
        claimedById: aarav.id,
      },
      {
        type: LostAndFoundType.LOST,
        title: 'Computer Networks Handwritten Revision Diary',
        description: 'Spiral bound notebook with class diagrams and gate practice questions. Left in lab.',
        category: 'Books & Notes',
        location: 'CS Lab 304 / East Wing Bench',
        status: LostAndFoundStatus.OPEN,
        authorId: priya.id,
      },
    ],
  });

  // 3. Seed Maintenance Tickets
  await prisma.maintenanceTicket.createMany({
    data: [
      {
        title: 'Overhead Projector HDMI Port Damaged',
        description: 'The HDMI input flickers intermittently during lectures, requiring urgent technician check.',
        building: 'CS/IT Wing',
        floor: '3rd Floor',
        roomOrLab: 'Lecture Hall A-302',
        wingSide: 'East Wing',
        equipmentType: 'Projector & Audio/Visual',
        urgency: TicketUrgency.HIGH,
        beforeImageUrl: 'https://images.unsplash.com/photo-1588508065123-287b28e013da?w=600&auto=format&fit=crop&q=60',
        status: TicketStatus.PENDING_HOD,
        reporterId: aarav.id,
      },
      {
        title: 'Split Air Conditioner Water Leakage',
        description: 'AC unit above workstation leaking water onto server rack enclosure.',
        building: 'Main Academic Block',
        floor: '1st Floor',
        roomOrLab: 'CSE Department Server Room',
        wingSide: 'Central Corridor',
        equipmentType: 'Air Conditioner & HVAC',
        urgency: TicketUrgency.HIGH,
        status: TicketStatus.APPROVED,
        hodRemarks: 'Approved for urgent HVAC technician dispatch. Server equipment must be shielded.',
        reporterId: hod.id,
        approvedById: hod.id,
      },
      {
        title: 'Desktop PC 14 Motherboard RAM Slot Failure',
        description: 'Workstation emits continuous beep code on POST. 8GB DDR4 RAM stick unseated/damaged.',
        building: 'CS/IT Wing',
        floor: '2nd Floor',
        roomOrLab: 'CS Lab 204',
        wingSide: 'North Wing',
        equipmentType: 'Desktop PC & Lab Workstations',
        urgency: TicketUrgency.MEDIUM,
        beforeImageUrl: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=600&auto=format&fit=crop&q=60',
        afterImageUrl: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600&auto=format&fit=crop&q=60',
        status: TicketStatus.RESOLVED,
        hodRemarks: 'Replaced faulty DDR4 module and ran memtest86 overnight with zero errors. Workstation ready for student practicals.',
        reporterId: priya.id,
        approvedById: hod.id,
      },
      {
        title: 'Broken fluorescent tube light in corridor',
        description: 'Light fixture buzzing loudly and flickering near water cooler.',
        building: 'Mechanical Block',
        floor: '2nd Floor',
        roomOrLab: 'Corridor near B-205',
        wingSide: 'West Side',
        equipmentType: 'Electrical & Light Fixture',
        urgency: TicketUrgency.LOW,
        status: TicketStatus.IN_PROGRESS,
        hodRemarks: 'Electrician requisition #402 issued.',
        reporterId: priya.id,
        approvedById: hod.id,
      },
    ],
  });

  // 4. Seed Academic Network & Friend Requests
  // Aarav sent request to Priya (Pending for testing accept/reject)
  const req1 = await prisma.friendRequest.create({
    data: {
      senderId: aarav.id,
      receiverId: priya.id,
      status: FriendRequestStatus.PENDING,
    },
  });

  const post1 = await prisma.post.create({
    data: {
      authorId: priya.id,
      title: 'Campus Placement Milestone: SDE Intern Offer Secured! 🎉',
      content: 'Thrilled to share that I have accepted a Summer SWE internship offer at Microsoft! Grateful to the CS faculty and Dr. Kulkarni for their mentorship. For juniors preparing for upcoming online assessments and system design rounds, I will be hosting a mock interview session this Friday. Feel free to connect and ask any questions!',
      tag: PostTag.ACHIEVEMENT,
      imageUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=60',
      upvotes: 2,
    },
  });

  const post2 = await prisma.post.create({
    data: {
      authorId: aarav.id,
      title: 'Idea: Real-Time Lab Occupancy Tracker using Computer Vision',
      content: 'We often find CS Lab 302 and the library study cubicles fully occupied during peak hours. What if we deploy low-power ESP32-CAM nodes with lightweight YOLOv8 nano edge models to publish live seat availability to Campus 360? Looking for 1 teammate with IoT/C++ hardware experience to build this for the upcoming Smart Campus Hackathon!',
      tag: PostTag.IDEA,
      imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=60',
      upvotes: 1,
    },
  });

  const post3 = await prisma.post.create({
    data: {
      authorId: hod.id,
      title: 'Recommended Research Readings: Cloud Native Architectures & Distributed Systems',
      content: 'For all 7th & 8th semester students finalizing their Capstone Project proposals, please review the IEEE guidelines and distributed consensus papers uploaded in the Study Vault. Office consultation slots are open on Tuesdays and Thursdays.',
      tag: PostTag.NOTES,
      upvotes: 1,
    },
  });

  // Comments
  await prisma.postComment.createMany({
    data: [
      {
        postId: post1.id,
        authorId: aarav.id,
        content: 'Heartiest congratulations Priya! Inspiring journey. Will definitely attend the Friday session!',
      },
      {
        postId: post1.id,
        authorId: hod.id,
        content: 'Proud achievement Priya! Setting a stellar benchmark for your department juniors.',
      },
      {
        postId: post2.id,
        authorId: priya.id,
        content: 'Brilliant concept Aarav! You can tap into the existing RTSP stream if the lab admin approves. Happy to review your system architecture proposal.',
      },
    ],
  });

  // Upvotes
  await prisma.postUpvote.createMany({
    data: [
      { postId: post1.id, userId: aarav.id },
      { postId: post1.id, userId: hod.id },
      { postId: post2.id, userId: priya.id },
      { postId: post3.id, userId: aarav.id },
    ],
  });

  // 4b. Seed Mentorship & Teammate Requests
  await prisma.mentorshipRequest.createMany({
    data: [
      {
        type: MentorshipRequestType.MENTORSHIP,
        senderId: aarav.id,
        receiverId: priya.id,
        projectOrGoal: 'System Design & Placement Prep',
        message: 'Hi Priya! I saw your achievement post about your Microsoft offer. I am preparing for 3rd-year summer internship drives and would love your mentorship on high-level system design fundamentals.',
        status: MentorshipRequestStatus.PENDING,
      },
      {
        type: MentorshipRequestType.TEAMMATE,
        senderId: ananya.id,
        receiverId: aarav.id,
        projectOrGoal: 'Smart India Hackathon - Campus 360 UI',
        message: 'Hey Aarav! I loved your Real-Time Lab Occupancy idea. I can design the complete Figma wireframes and mobile Flutter UI!',
        status: MentorshipRequestStatus.PENDING,
      },
      {
        type: MentorshipRequestType.TEAMMATE,
        senderId: rohan.id,
        receiverId: aarav.id,
        projectOrGoal: 'Autonomous IoT Lab Occupancy Nodes',
        message: 'I have 3 ESP32-CAM modules and 3D printed housings ready in the robotics lab. Let us build the hardware together!',
        status: MentorshipRequestStatus.ACCEPTED,
      },
    ],
  });

  // 5. Seed Study Resources
  await prisma.studyResource.createMany({
    data: [
      {
        title: 'Data Structures & Algorithms End-Sem PYQs (2021-2025)',
        subject: 'Data Structures & Algorithms',
        branch: 'Computer Science',
        semester: 3,
        resourceType: ResourceType.PYQ,
        fileUrl: 'https://campus360.internal/vault/cs-dsa-pyq.pdf',
        authorId: priya.id,
        downloads: 214,
      },
      {
        title: 'Analog & Digital Electronics Practical Lab Manual',
        subject: 'Electronics Lab',
        branch: 'Electronics & Communication',
        semester: 3,
        resourceType: ResourceType.LAB_MANUAL,
        fileUrl: 'https://campus360.internal/vault/ece-electronics-lab.pdf',
        authorId: rohan.id,
        downloads: 165,
      },
      {
        title: 'Operating Systems End-Sem Question Papers (2022-2025)',
        subject: 'Operating Systems',
        branch: 'Computer Science',
        semester: 5,
        resourceType: ResourceType.PYQ,
        fileUrl: 'https://campus360.internal/vault/cs-os-pyq.pdf',
        authorId: priya.id,
        downloads: 148,
      },
      {
        title: 'Database Management Systems Full Handwritten Notes',
        subject: 'DBMS',
        branch: 'Computer Science',
        semester: 4,
        resourceType: ResourceType.NOTES,
        fileUrl: 'https://campus360.internal/vault/cs-dbms-notes.pdf',
        authorId: aarav.id,
        downloads: 92,
      },
      {
        title: 'Computer Networks Socket Programming Lab Manual',
        subject: 'Computer Networks',
        branch: 'Computer Science',
        semester: 5,
        resourceType: ResourceType.LAB_MANUAL,
        fileUrl: 'https://campus360.internal/vault/cn-lab-manual.pdf',
        authorId: priya.id,
        downloads: 65,
      },
      {
        title: 'Digital Electronics & Microprocessors Formula Cheatsheet',
        subject: 'Digital Electronics',
        branch: 'Electronics & Communication',
        semester: 3,
        resourceType: ResourceType.CHEATSHEET,
        fileUrl: 'https://campus360.internal/vault/de-cheatsheet.pdf',
        authorId: rohan.id,
        downloads: 180,
      },
    ],
  });

  // 6. Seed Marketplace Items
  await prisma.marketplaceItem.createMany({
    data: [
      {
        title: 'Casio fx-991EX Classwiz Scientific Calculator',
        description: 'Essential for Engineering Mathematics & Circuit Analysis exams. High-resolution screen, all 552 functions working perfectly, fresh battery installed.',
        price: 650,
        listingType: ListingType.SELL,
        category: 'Drafters & Calculators',
        condition: 'Like New',
        imageUrl: 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=600&auto=format&fit=crop&q=60',
        status: ItemStatus.AVAILABLE,
        sellerId: aarav.id,
      },
      {
        title: 'Omega Mini-Drafter with Steel Clamp & Protractor Scale',
        description: 'Required for 1st/2nd year Engineering Graphics and Machine Drawing practicals. Free from scratches, smooth parallel movement.',
        price: 50,
        listingType: ListingType.RENT,
        rentDuration: 'Per Week',
        category: 'Drafters & Calculators',
        condition: 'Good',
        imageUrl: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=600&auto=format&fit=crop&q=60',
        status: ItemStatus.AVAILABLE,
        sellerId: rohan.id,
      },
      {
        title: 'Introduction to Algorithms (CLRS 3rd Edition)',
        description: 'Hardcover textbook, thoroughly highlighted with important gate exam notes.',
        price: 450,
        listingType: ListingType.SELL,
        category: 'Textbooks',
        condition: 'Good',
        imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=60',
        status: ItemStatus.AVAILABLE,
        sellerId: priya.id,
      },
      {
        title: 'Hero Sprint 21-Speed Geared Mountain Bicycle',
        description: 'Ideal for commuting between campus hostel and academic blocks. Dual disc brakes, front suspension, includes helmet and combination cable lock.',
        price: 250,
        listingType: ListingType.RENT,
        rentDuration: 'Per Month',
        category: 'Cycles & Gear',
        condition: 'Good',
        imageUrl: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=600&auto=format&fit=crop&q=60',
        status: ItemStatus.AVAILABLE,
        sellerId: priya.id,
      },
    ],
  });

  console.log('🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
