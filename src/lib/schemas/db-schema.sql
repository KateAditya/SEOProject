-- ============================================================================
-- RankForge SEO Intelligence Database Schema
-- Enterprise-grade storage for SEO audits and analysis results
-- ============================================================================

-- ============================================================================
-- CORE AUDIT TABLES
-- ============================================================================

CREATE TABLE IF NOT EXISTS seo_audits (
  id UUID PRIMARY KEY,
  url VARCHAR(2048) NOT NULL,
  timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  created_by UUID,
  workspace_id UUID,
  
  -- Score snapshots
  overall_score NUMERIC(3,1),
  technical_score NUMERIC(3,1),
  semantic_score NUMERIC(3,1),
  cro_score NUMERIC(3,1),
  content_score NUMERIC(3,1),
  trust_score NUMERIC(3,1),
  performance_score NUMERIC(3,1),
  
  -- Metadata
  page_title VARCHAR(255),
  page_description TEXT,
  
  CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UPDATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_workspace_url (workspace_id, url),
  INDEX idx_timestamp (timestamp),
  INDEX idx_status (status)
);

-- ============================================================================
-- TECHNICAL SEO ISSUES
-- ============================================================================

CREATE TABLE IF NOT EXISTS technical_issues (
  id UUID PRIMARY KEY,
  audit_id UUID NOT NULL,
  issue_type VARCHAR(100) NOT NULL,
  severity VARCHAR(50) NOT NULL,
  
  current_value TEXT,
  recommended_value TEXT,
  affected_pages INT,
  issue_count INT,
  
  CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (audit_id) REFERENCES seo_audits(id) ON DELETE CASCADE,
  INDEX idx_audit_severity (audit_id, severity)
);

CREATE TABLE IF NOT EXISTS meta_tag_issues (
  id UUID PRIMARY KEY,
  audit_id UUID NOT NULL,
  tag_type VARCHAR(50) NOT NULL,
  current_value VARCHAR(255),
  recommended_value VARCHAR(255),
  page_count INT,
  
  CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (audit_id) REFERENCES seo_audits(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS heading_issues (
  id UUID PRIMARY KEY,
  audit_id UUID NOT NULL,
  issue_type VARCHAR(100) NOT NULL,
  severity VARCHAR(50) NOT NULL,
  h1_count INT,
  h2_count INT,
  h3_count INT,
  
  CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (audit_id) REFERENCES seo_audits(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS schema_issues (
  id UUID PRIMARY KEY,
  audit_id UUID NOT NULL,
  schema_type VARCHAR(100) NOT NULL,
  issue_type VARCHAR(100) NOT NULL,
  severity VARCHAR(50) NOT NULL,
  page_count INT,
  
  CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (audit_id) REFERENCES seo_audits(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS broken_links (
  id UUID PRIMARY KEY,
  audit_id UUID NOT NULL,
  url VARCHAR(2048) NOT NULL,
  source_page VARCHAR(2048),
  status_code INT,
  last_checked TIMESTAMP,
  
  CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (audit_id) REFERENCES seo_audits(id) ON DELETE CASCADE,
  INDEX idx_status_code (status_code)
);

-- ============================================================================
-- SEMANTIC SEO DATA
-- ============================================================================

CREATE TABLE IF NOT EXISTS semantic_entities (
  id UUID PRIMARY KEY,
  audit_id UUID NOT NULL,
  entity_name VARCHAR(255) NOT NULL,
  entity_type VARCHAR(100) NOT NULL,
  mentions INT,
  sentiment VARCHAR(50),
  
  CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (audit_id) REFERENCES seo_audits(id) ON DELETE CASCADE,
  INDEX idx_audit_type (audit_id, entity_type)
);

CREATE TABLE IF NOT EXISTS topic_clusters (
  id UUID PRIMARY KEY,
  audit_id UUID NOT NULL,
  main_topic VARCHAR(255) NOT NULL,
  subtopic_count INT,
  semantic_score NUMERIC(3,1),
  gap_count INT,
  
  CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (audit_id) REFERENCES seo_audits(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS keyword_analysis (
  id UUID PRIMARY KEY,
  audit_id UUID NOT NULL,
  keyword VARCHAR(255) NOT NULL,
  search_intent VARCHAR(100) NOT NULL,
  density NUMERIC(5,3),
  distribution VARCHAR(50),
  opportunity_score NUMERIC(3,1),
  
  CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (audit_id) REFERENCES seo_audits(id) ON DELETE CASCADE,
  INDEX idx_keyword (keyword)
);

CREATE TABLE IF NOT EXISTS eeat_signals (
  id UUID PRIMARY KEY,
  audit_id UUID NOT NULL,
  expertise_score NUMERIC(3,1),
  authority_score NUMERIC(3,1),
  trustworthiness_score NUMERIC(3,1),
  experience_score NUMERIC(3,1),
  overall_score NUMERIC(3,1),
  
  CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (audit_id) REFERENCES seo_audits(id) ON DELETE CASCADE
);

-- ============================================================================
-- CRO & UX DATA
-- ============================================================================

CREATE TABLE IF NOT EXISTS cro_elements (
  id UUID PRIMARY KEY,
  audit_id UUID NOT NULL,
  element_type VARCHAR(100) NOT NULL,
  element_text VARCHAR(255),
  visibility VARCHAR(100),
  position_x INT,
  position_y INT,
  clarity_score NUMERIC(3,1),
  urgency_score NUMERIC(3,1),
  
  CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (audit_id) REFERENCES seo_audits(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS ux_issues (
  id UUID PRIMARY KEY,
  audit_id UUID NOT NULL,
  issue_type VARCHAR(100) NOT NULL,
  severity VARCHAR(50) NOT NULL,
  element_count INT,
  
  CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (audit_id) REFERENCES seo_audits(id) ON DELETE CASCADE,
  INDEX idx_audit_severity (audit_id, severity)
);

-- ============================================================================
-- RECOMMENDATIONS
-- ============================================================================

CREATE TABLE IF NOT EXISTS recommendations (
  id UUID PRIMARY KEY,
  audit_id UUID NOT NULL,
  category VARCHAR(100) NOT NULL,
  priority VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  implementation TEXT,
  estimated_impact NUMERIC(3,1),
  difficulty VARCHAR(100),
  pages_affected INT,
  
  CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (audit_id) REFERENCES seo_audits(id) ON DELETE CASCADE,
  INDEX idx_priority (priority),
  INDEX idx_category (category)
);

CREATE TABLE IF NOT EXISTS recommendation_groups (
  id UUID PRIMARY KEY,
  audit_id UUID NOT NULL,
  category VARCHAR(100) NOT NULL,
  recommendation_count INT,
  estimated_impact NUMERIC(3,1),
  estimated_time_hours INT,
  
  CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (audit_id) REFERENCES seo_audits(id) ON DELETE CASCADE
);

-- ============================================================================
-- INSIGHTS & ANALYSIS
-- ============================================================================

CREATE TABLE IF NOT EXISTS audit_insights (
  id UUID PRIMARY KEY,
  audit_id UUID NOT NULL,
  insight_type VARCHAR(100) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  priority NUMERIC(3,1),
  
  CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (audit_id) REFERENCES seo_audits(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS score_history (
  id UUID PRIMARY KEY,
  audit_id UUID NOT NULL,
  previous_score NUMERIC(3,1),
  current_score NUMERIC(3,1),
  improvement NUMERIC(5,2),
  trend VARCHAR(50),
  
  CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (audit_id) REFERENCES seo_audits(id) ON DELETE CASCADE,
  INDEX idx_audit_trend (audit_id, trend)
);

-- ============================================================================
-- AUDIT PROGRESS & TRACKING
-- ============================================================================

CREATE TABLE IF NOT EXISTS audit_progress (
  id UUID PRIMARY KEY,
  audit_id UUID NOT NULL,
  stage VARCHAR(100) NOT NULL,
  progress_percent INT,
  current_task VARCHAR(255),
  started_at TIMESTAMP,
  estimated_completion TIMESTAMP,
  
  CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UPDATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (audit_id) REFERENCES seo_audits(id) ON DELETE CASCADE,
  INDEX idx_stage (stage)
);

-- ============================================================================
-- AUDIT SNAPSHOTS (For trend analysis)
-- ============================================================================

CREATE TABLE IF NOT EXISTS audit_snapshots (
  id UUID PRIMARY KEY,
  audit_id UUID NOT NULL,
  snapshot_time TIMESTAMP,
  overall_score NUMERIC(3,1),
  technical_score NUMERIC(3,1),
  semantic_score NUMERIC(3,1),
  cro_score NUMERIC(3,1),
  issue_count INT,
  recommendation_count INT,
  
  CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (audit_id) REFERENCES seo_audits(id) ON DELETE CASCADE,
  INDEX idx_audit_time (audit_id, snapshot_time)
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

CREATE INDEX idx_audits_created ON seo_audits(CREATED_AT DESC);
CREATE INDEX idx_audits_workspace_status ON seo_audits(workspace_id, status);
CREATE INDEX idx_issues_severity_count ON technical_issues(severity, issue_count);
CREATE INDEX idx_recommendations_priority ON recommendations(priority);
CREATE INDEX idx_snapshots_trend ON audit_snapshots(audit_id, snapshot_time);

-- ============================================================================
-- VIEWS FOR REPORTING
-- ============================================================================

CREATE VIEW audit_summary AS
SELECT
  a.id,
  a.url,
  a.overall_score,
  a.technical_score,
  a.semantic_score,
  a.cro_score,
  a.trust_score,
  COUNT(DISTINCT r.id) as recommendation_count,
  COUNT(DISTINCT t.id) as technical_issue_count,
  a.completed_at,
  a.CREATED_AT
FROM seo_audits a
LEFT JOIN recommendations r ON a.id = r.audit_id
LEFT JOIN technical_issues t ON a.id = t.audit_id
GROUP BY a.id;

CREATE VIEW issue_severity_distribution AS
SELECT
  audit_id,
  severity,
  COUNT(*) as count
FROM technical_issues
GROUP BY audit_id, severity;

CREATE VIEW recommendation_impact_summary AS
SELECT
  audit_id,
  category,
  AVG(estimated_impact) as avg_impact,
  COUNT(*) as count
FROM recommendations
GROUP BY audit_id, category;
