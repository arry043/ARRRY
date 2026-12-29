-- Idempotent initial category seed (safe to re-run; preserves admin edits)
INSERT INTO public.resource_categories (name, slug, description, icon, sort_order, is_active)
VALUES
  ('Cloud & Hosting', 'cloud-hosting', 'Cloud platforms, serverless runtimes, and managed hosting providers.', 'Cloud', 10, true),
  ('AI Tools', 'ai-tools', 'LLM APIs, coding assistants, and applied AI workflows.', 'Sparkles', 20, true),
  ('Developer Tools', 'developer-tools', 'Editors, CLIs, testing suites, and engineering productivity software.', 'Terminal', 30, true),
  ('Database & Backend', 'database-backend', 'PostgreSQL, BaaS platforms, caching, and backend infrastructure.', 'Database', 40, true),
  ('Domains & DNS', 'domains-dns', 'Domain registrars, DNS management, and edge security services.', 'Globe', 50, true),
  ('Design & UI', 'design-ui', 'UI kits, prototyping tools, icon libraries, and design systems.', 'Palette', 60, true),
  ('Productivity', 'productivity', 'Documentation, project tracking, and daily workflow tools.', 'CheckSquare', 70, true),
  ('Video & Content Creation', 'video-content-creation', 'Recording, editing, and technical content publishing tools.', 'Video', 80, true),
  ('Learning & Courses', 'learning-courses', 'Books, technical courses, and engineering reference materials.', 'BookOpen', 90, true),
  ('Hardware & Accessories', 'hardware-accessories', 'Workstations, monitors, keyboards, and desk hardware.', 'Cpu', 100, true),
  ('Free Resources', 'free-resources', 'Free tiers, open-source utilities, and zero-cost starter tools.', 'Gift', 110, true),
  ('ARRRY Products', 'arrry-products', 'Software, templates, and open-source tools built by ARRRY.', 'Layers', 120, true)
ON CONFLICT (slug) DO NOTHING;
