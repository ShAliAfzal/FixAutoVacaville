BEGIN TRY

BEGIN TRAN;

-- CreateTable
CREATE TABLE [dbo].[AdminUser] (
    [id] NVARCHAR(1000) NOT NULL,
    [email] NVARCHAR(320) NOT NULL,
    [passwordHash] NVARCHAR(255) NOT NULL,
    [name] NVARCHAR(200) NOT NULL,
    [role] NVARCHAR(50) NOT NULL CONSTRAINT [AdminUser_role_df] DEFAULT 'staff',
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [AdminUser_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [AdminUser_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [AdminUser_email_key] UNIQUE NONCLUSTERED ([email])
);

-- CreateTable
CREATE TABLE [dbo].[Lead] (
    [id] NVARCHAR(1000) NOT NULL,
    [name] NVARCHAR(200) NOT NULL,
    [email] NVARCHAR(320) NOT NULL CONSTRAINT [Lead_email_df] DEFAULT '',
    [phone] NVARCHAR(50) NOT NULL,
    [service] NVARCHAR(100) NOT NULL,
    [source] NVARCHAR(100) NOT NULL CONSTRAINT [Lead_source_df] DEFAULT 'chatbot',
    [status] NVARCHAR(50) NOT NULL CONSTRAINT [Lead_status_df] DEFAULT 'new',
    [landingPage] NVARCHAR(1000),
    [referrer] NVARCHAR(1000),
    [utmSource] NVARCHAR(200),
    [utmMedium] NVARCHAR(200),
    [utmCampaign] NVARCHAR(200),
    [deviceType] NVARCHAR(50),
    [browser] NVARCHAR(100),
    [os] NVARCHAR(100),
    [ipAddress] NVARCHAR(64),
    [country] NVARCHAR(100),
    [region] NVARCHAR(100),
    [city] NVARCHAR(100),
    [conversationJson] NVARCHAR(max),
    [answersJson] NVARCHAR(max),
    [photosJson] NVARCHAR(max),
    [notes] NVARCHAR(max),
    [visitorId] NVARCHAR(100),
    [sessionId] NVARCHAR(100),
    [deletedAt] DATETIME2,
    [deletedBy] NVARCHAR(100),
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Lead_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [Lead_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Visitor] (
    [id] NVARCHAR(100) NOT NULL,
    [firstSeenAt] DATETIME2 NOT NULL CONSTRAINT [Visitor_firstSeenAt_df] DEFAULT CURRENT_TIMESTAMP,
    [lastSeenAt] DATETIME2 NOT NULL CONSTRAINT [Visitor_lastSeenAt_df] DEFAULT CURRENT_TIMESTAMP,
    [country] NVARCHAR(100),
    [region] NVARCHAR(100),
    [city] NVARCHAR(100),
    [deviceType] NVARCHAR(50),
    [browser] NVARCHAR(100),
    [os] NVARCHAR(100),
    [screenWidth] INT,
    [screenHeight] INT,
    CONSTRAINT [Visitor_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Session] (
    [id] NVARCHAR(100) NOT NULL,
    [visitorId] NVARCHAR(100) NOT NULL,
    [startedAt] DATETIME2 NOT NULL CONSTRAINT [Session_startedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [lastActiveAt] DATETIME2 NOT NULL CONSTRAINT [Session_lastActiveAt_df] DEFAULT CURRENT_TIMESTAMP,
    [landingPage] NVARCHAR(1000),
    [referrer] NVARCHAR(1000),
    [utmSource] NVARCHAR(200),
    [utmMedium] NVARCHAR(200),
    [utmCampaign] NVARCHAR(200),
    [utmContent] NVARCHAR(200),
    [utmTerm] NVARCHAR(200),
    [sourceType] NVARCHAR(50),
    CONSTRAINT [Session_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[AnalyticsEvent] (
    [id] NVARCHAR(1000) NOT NULL,
    [visitorId] NVARCHAR(100) NOT NULL,
    [sessionId] NVARCHAR(100) NOT NULL,
    [name] NVARCHAR(100) NOT NULL,
    [path] NVARCHAR(1000),
    [title] NVARCHAR(500),
    [referrer] NVARCHAR(1000),
    [payloadJson] NVARCHAR(max),
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [AnalyticsEvent_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [AnalyticsEvent_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[BlogPost] (
    [id] NVARCHAR(1000) NOT NULL,
    [slug] NVARCHAR(200) NOT NULL,
    [title] NVARCHAR(500) NOT NULL,
    [excerpt] NVARCHAR(max) NOT NULL,
    [content] NVARCHAR(max) NOT NULL,
    [coverImage] NVARCHAR(500),
    [coverAlt] NVARCHAR(500),
    [category] NVARCHAR(100) NOT NULL,
    [authorName] NVARCHAR(200) NOT NULL CONSTRAINT [BlogPost_authorName_df] DEFAULT 'Fix Auto Vacaville',
    [published] BIT NOT NULL CONSTRAINT [BlogPost_published_df] DEFAULT 0,
    [publishedAt] DATETIME2,
    [readingMins] INT NOT NULL CONSTRAINT [BlogPost_readingMins_df] DEFAULT 5,
    [seoTitle] NVARCHAR(500),
    [seoDescription] NVARCHAR(max),
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [BlogPost_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [BlogPost_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [BlogPost_slug_key] UNIQUE NONCLUSTERED ([slug])
);

-- CreateTable
CREATE TABLE [dbo].[JobPosting] (
    [id] NVARCHAR(1000) NOT NULL,
    [slug] NVARCHAR(200) NOT NULL,
    [title] NVARCHAR(300) NOT NULL,
    [department] NVARCHAR(100) NOT NULL,
    [location] NVARCHAR(200) NOT NULL CONSTRAINT [JobPosting_location_df] DEFAULT 'Vacaville, CA',
    [employmentType] NVARCHAR(50) NOT NULL CONSTRAINT [JobPosting_employmentType_df] DEFAULT 'Full-time',
    [shortDescription] NVARCHAR(max) NOT NULL,
    [overview] NVARCHAR(max) NOT NULL,
    [responsibilities] NVARCHAR(max) NOT NULL,
    [requirements] NVARCHAR(max) NOT NULL,
    [benefits] NVARCHAR(max) NOT NULL,
    [published] BIT NOT NULL CONSTRAINT [JobPosting_published_df] DEFAULT 0,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [JobPosting_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [JobPosting_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [JobPosting_slug_key] UNIQUE NONCLUSTERED ([slug])
);

-- CreateTable
CREATE TABLE [dbo].[CareerApplication] (
    [id] NVARCHAR(1000) NOT NULL,
    [jobId] NVARCHAR(1000),
    [position] NVARCHAR(200) NOT NULL,
    [name] NVARCHAR(200) NOT NULL,
    [email] NVARCHAR(320) NOT NULL,
    [phone] NVARCHAR(50) NOT NULL,
    [linkedinUrl] NVARCHAR(500),
    [portfolioUrl] NVARCHAR(500),
    [coverLetter] NVARCHAR(max),
    [resumePath] NVARCHAR(500),
    [resumeName] NVARCHAR(255),
    [status] NVARCHAR(50) NOT NULL CONSTRAINT [CareerApplication_status_df] DEFAULT 'new',
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [CareerApplication_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [CareerApplication_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[LoginAttempt] (
    [id] NVARCHAR(1000) NOT NULL,
    [ipHash] NVARCHAR(128) NOT NULL,
    [email] NVARCHAR(320),
    [success] BIT NOT NULL,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [LoginAttempt_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [LoginAttempt_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Lead_status_idx] ON [dbo].[Lead]([status]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Lead_service_idx] ON [dbo].[Lead]([service]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Lead_createdAt_idx] ON [dbo].[Lead]([createdAt]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Lead_email_idx] ON [dbo].[Lead]([email]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Lead_country_idx] ON [dbo].[Lead]([country]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Lead_deletedAt_idx] ON [dbo].[Lead]([deletedAt]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Visitor_lastSeenAt_idx] ON [dbo].[Visitor]([lastSeenAt]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Session_visitorId_idx] ON [dbo].[Session]([visitorId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Session_startedAt_idx] ON [dbo].[Session]([startedAt]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [AnalyticsEvent_name_createdAt_idx] ON [dbo].[AnalyticsEvent]([name], [createdAt]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [AnalyticsEvent_path_createdAt_idx] ON [dbo].[AnalyticsEvent]([path], [createdAt]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [AnalyticsEvent_sessionId_idx] ON [dbo].[AnalyticsEvent]([sessionId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [AnalyticsEvent_visitorId_createdAt_idx] ON [dbo].[AnalyticsEvent]([visitorId], [createdAt]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [AnalyticsEvent_createdAt_idx] ON [dbo].[AnalyticsEvent]([createdAt]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [BlogPost_published_publishedAt_idx] ON [dbo].[BlogPost]([published], [publishedAt]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [BlogPost_category_idx] ON [dbo].[BlogPost]([category]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [JobPosting_published_idx] ON [dbo].[JobPosting]([published]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [CareerApplication_status_idx] ON [dbo].[CareerApplication]([status]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [CareerApplication_position_idx] ON [dbo].[CareerApplication]([position]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [CareerApplication_createdAt_idx] ON [dbo].[CareerApplication]([createdAt]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [LoginAttempt_ipHash_createdAt_idx] ON [dbo].[LoginAttempt]([ipHash], [createdAt]);

-- AddForeignKey
ALTER TABLE [dbo].[Session] ADD CONSTRAINT [Session_visitorId_fkey] FOREIGN KEY ([visitorId]) REFERENCES [dbo].[Visitor]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AnalyticsEvent] ADD CONSTRAINT [AnalyticsEvent_visitorId_fkey] FOREIGN KEY ([visitorId]) REFERENCES [dbo].[Visitor]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AnalyticsEvent] ADD CONSTRAINT [AnalyticsEvent_sessionId_fkey] FOREIGN KEY ([sessionId]) REFERENCES [dbo].[Session]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[CareerApplication] ADD CONSTRAINT [CareerApplication_jobId_fkey] FOREIGN KEY ([jobId]) REFERENCES [dbo].[JobPosting]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH

