-- CreateTable
CREATE TABLE "User" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true
);

-- CreateTable
CREATE TABLE "Profile" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "designation" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "qualification" TEXT,
    "promotionDetails" TEXT,
    "gradePay" TEXT NOT NULL DEFAULT '',
    "dateOfLastPromotion" TEXT NOT NULL DEFAULT '',
    "address" TEXT NOT NULL DEFAULT '',
    "freshQualifications" TEXT NOT NULL DEFAULT '',
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Profile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AcademicYear" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "label" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true
);

-- CreateTable
CREATE TABLE "TeachingRecord" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "academicYearId" INTEGER NOT NULL,
    "subjectCode" TEXT NOT NULL DEFAULT '',
    "subjectName" TEXT NOT NULL,
    "class" TEXT NOT NULL,
    "semester" TEXT NOT NULL,
    "targetLectures" INTEGER NOT NULL DEFAULT 40,
    "lecturesConducted" INTEGER NOT NULL,
    CONSTRAINT "TeachingRecord_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "TeachingRecord_academicYearId_fkey" FOREIGN KEY ("academicYearId") REFERENCES "AcademicYear" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "WorkRecord" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "academicYearId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "startDate" DATETIME NOT NULL,
    "endDate" DATETIME NOT NULL,
    "filepath" TEXT,
    "uploadedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WorkRecord_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "WorkRecord_academicYearId_fkey" FOREIGN KEY ("academicYearId") REFERENCES "AcademicYear" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Publication" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "academicYearId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "publisher" TEXT NOT NULL,
    "journal" TEXT,
    "conference" TEXT,
    "date" DATETIME NOT NULL,
    "description" TEXT,
    "journalName" TEXT,
    "volumeNo" TEXT,
    "pageNo" TEXT,
    "issnIsbnNo" TEXT,
    "indexing" TEXT,
    "guideMentor" TEXT,
    "selfScore" REAL NOT NULL DEFAULT 0,
    "verifiedScore" REAL NOT NULL DEFAULT 0,
    CONSTRAINT "Publication_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Publication_academicYearId_fkey" FOREIGN KEY ("academicYearId") REFERENCES "AcademicYear" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Certificate" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "academicYearId" INTEGER,
    "filename" TEXT NOT NULL,
    "filepath" TEXT NOT NULL,
    "certName" TEXT,
    "startDate" DATETIME,
    "endDate" DATETIME,
    "uploadedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Certificate_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Certificate_academicYearId_fkey" FOREIGN KEY ("academicYearId") REFERENCES "AcademicYear" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Remark" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "academicYearId" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "authorId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Remark_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Remark_academicYearId_fkey" FOREIGN KEY ("academicYearId") REFERENCES "AcademicYear" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Remark_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AppraisalScore" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "academicYearId" INTEGER NOT NULL,
    "cat1_a_self" REAL NOT NULL DEFAULT 0,
    "cat1_a_verified" REAL NOT NULL DEFAULT 0,
    "cat1_b_self" REAL NOT NULL DEFAULT 0,
    "cat1_b_verified" REAL NOT NULL DEFAULT 0,
    "cat1_c_self" REAL NOT NULL DEFAULT 0,
    "cat1_c_verified" REAL NOT NULL DEFAULT 0,
    "cat1_d_self" REAL NOT NULL DEFAULT 0,
    "cat1_d_verified" REAL NOT NULL DEFAULT 0,
    "cat1_e_self" REAL NOT NULL DEFAULT 0,
    "cat1_e_verified" REAL NOT NULL DEFAULT 0,
    "cat1_g_self" REAL NOT NULL DEFAULT 0,
    "cat1_g_verified" REAL NOT NULL DEFAULT 0,
    "cat1_total_self" REAL NOT NULL DEFAULT 0,
    "cat1_total_verified" REAL NOT NULL DEFAULT 0,
    "cat2_1_self" REAL NOT NULL DEFAULT 0,
    "cat2_1_verified" REAL NOT NULL DEFAULT 0,
    "cat2_2_self" REAL NOT NULL DEFAULT 0,
    "cat2_2_verified" REAL NOT NULL DEFAULT 0,
    "cat2_3_self" REAL NOT NULL DEFAULT 0,
    "cat2_3_verified" REAL NOT NULL DEFAULT 0,
    "cat2_4_self" REAL NOT NULL DEFAULT 0,
    "cat2_4_verified" REAL NOT NULL DEFAULT 0,
    "cat2_total_self" REAL NOT NULL DEFAULT 0,
    "cat2_total_verified" REAL NOT NULL DEFAULT 0,
    "cat3_a_self" REAL NOT NULL DEFAULT 0,
    "cat3_a_verified" REAL NOT NULL DEFAULT 0,
    "cat3_b_self" REAL NOT NULL DEFAULT 0,
    "cat3_b_verified" REAL NOT NULL DEFAULT 0,
    "cat3_c_self" REAL NOT NULL DEFAULT 0,
    "cat3_c_verified" REAL NOT NULL DEFAULT 0,
    "cat3_d_self" REAL NOT NULL DEFAULT 0,
    "cat3_d_verified" REAL NOT NULL DEFAULT 0,
    "cat3_e_i_self" REAL NOT NULL DEFAULT 0,
    "cat3_e_i_verified" REAL NOT NULL DEFAULT 0,
    "cat3_e_ii_self" REAL NOT NULL DEFAULT 0,
    "cat3_e_ii_verified" REAL NOT NULL DEFAULT 0,
    "cat3_e_iii_self" REAL NOT NULL DEFAULT 0,
    "cat3_e_iii_verified" REAL NOT NULL DEFAULT 0,
    "cat3_f_self" REAL NOT NULL DEFAULT 0,
    "cat3_f_verified" REAL NOT NULL DEFAULT 0,
    "cat3_total_self" REAL NOT NULL DEFAULT 0,
    "cat3_total_verified" REAL NOT NULL DEFAULT 0,
    "grand_total_self" REAL NOT NULL DEFAULT 0,
    "grand_total_verified" REAL NOT NULL DEFAULT 0,
    "gradeTeaching" TEXT NOT NULL DEFAULT '',
    "gradeExtension" TEXT NOT NULL DEFAULT '',
    "gradeResearch" TEXT NOT NULL DEFAULT '',
    "gradeAdministration" TEXT NOT NULL DEFAULT '',
    "overallGrading" TEXT NOT NULL DEFAULT '',
    "justification" TEXT NOT NULL DEFAULT '',
    "hodComments" TEXT NOT NULL DEFAULT '',
    "hodRemarksSuggestions" TEXT NOT NULL DEFAULT '',
    "principalRemarks" TEXT NOT NULL DEFAULT '',
    "hodSigned" BOOLEAN NOT NULL DEFAULT false,
    "principalSigned" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "CategoryIIActivity" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "academicYearId" INTEGER NOT NULL,
    "categoryType" TEXT NOT NULL,
    "activityName" TEXT NOT NULL,
    "avgHoursPerWeek" TEXT NOT NULL,
    "selfScore" REAL NOT NULL DEFAULT 0,
    "verifiedScore" REAL NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "BookChapter" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "academicYearId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "bookTitle" TEXT NOT NULL,
    "editorPublisher" TEXT NOT NULL,
    "issnIsbnNo" TEXT NOT NULL,
    "peerReviewed" TEXT NOT NULL,
    "noOfCoauthors" INTEGER NOT NULL,
    "isMainAuthor" TEXT NOT NULL,
    "selfScore" REAL NOT NULL DEFAULT 0,
    "verifiedScore" REAL NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "ResearchProject" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "academicYearId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "agency" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "grantAmount" REAL NOT NULL,
    "projectType" TEXT NOT NULL,
    "outcome" TEXT,
    "selfScore" REAL NOT NULL DEFAULT 0,
    "verifiedScore" REAL NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "ResearchGuidance" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "academicYearId" INTEGER NOT NULL,
    "degreeType" TEXT NOT NULL,
    "noEnrolled" INTEGER NOT NULL DEFAULT 0,
    "thesisSubmitted" INTEGER NOT NULL DEFAULT 0,
    "degreeAwarded" INTEGER NOT NULL DEFAULT 0,
    "selfScore" REAL NOT NULL DEFAULT 0,
    "verifiedScore" REAL NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "FdpRecord" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "academicYearId" INTEGER NOT NULL,
    "programme" TEXT NOT NULL,
    "duration" TEXT NOT NULL,
    "organizedBy" TEXT NOT NULL,
    "selfScore" REAL NOT NULL DEFAULT 0,
    "verifiedScore" REAL NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "PaperPresented" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "academicYearId" INTEGER NOT NULL,
    "titleOfPaper" TEXT NOT NULL,
    "titleOfConference" TEXT NOT NULL,
    "organizedBy" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "selfScore" REAL NOT NULL DEFAULT 0,
    "verifiedScore" REAL NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "InvitedLecture" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "academicYearId" INTEGER NOT NULL,
    "titleOfLecture" TEXT NOT NULL,
    "titleOfConference" TEXT NOT NULL,
    "organizedBy" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "selfScore" REAL NOT NULL DEFAULT 0,
    "verifiedScore" REAL NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "AwardRecord" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "academicYearId" INTEGER NOT NULL,
    "awardName" TEXT NOT NULL,
    "fellowshipPostDoc" TEXT NOT NULL,
    "agency" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "disciplineSpecific" TEXT NOT NULL,
    "degreeWon" TEXT NOT NULL,
    "selfScore" REAL NOT NULL DEFAULT 0,
    "verifiedScore" REAL NOT NULL DEFAULT 0
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Profile_userId_key" ON "Profile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicYear_label_key" ON "AcademicYear"("label");

-- CreateIndex
CREATE UNIQUE INDEX "AppraisalScore_userId_academicYearId_key" ON "AppraisalScore"("userId", "academicYearId");
