-- =====================================================================
-- My CV, transcribed from the owner's résumé (December 3, 2026).
-- Safe to re-run: CV items are replaced, projects are upserted by slug.
-- =====================================================================

-- Contact (phone number intentionally left off the public site)
update public.cv_profile
   set contact = '{"email": "dong010403@gmail.com", "location": "Seoul, S. Korea"}'::jsonb
 where id = 1;

delete from public.cv_items;

insert into public.cv_items (section, sort_order, title, organization, period, description) values
-- Education
('education', 1, 'B.S. in Mechanical Engineering & Artificial Intelligence (Double Major)',
 'Chung-Ang University · Seoul, S. Korea', 'Mar. 2024 – Aug. 2027 (Expected)',
 'Major GPA: 4.09/4.50 (Mechanical Engineering), 4.50/4.50 (Artificial Intelligence, Double Major)'),
('education', 2, 'Nursing (Red Cross College of Nursing), transferred to Mechanical Engineering',
 'Chung-Ang University · Seoul, S. Korea', 'Mar. 2023 – Feb. 2024', ''),

-- Work / research experience
('research', 1, 'Research Intern | Medical Robotics Center',
 'Korea Institute of Science and Technology (KIST) · Seoul, S. Korea', 'Jan. 2026 – Feb. 2026',
$$• Reviewed Vision-Language-Action (VLA) frameworks for surgical robot automation (Advised by Dr. Deukhee Lee).
• Fabricated an anthropomorphic surgical phantom using gypsum for bone structures and gelatin for tissue-mimicking to replicate realistic clinical environments.$$),

-- Datasets & open-source contributions
('publications', 1, 'Real-World Robot Demonstration Datasets for VLA Learning',
 'SO-ARM · LeRobot · Hugging Face', 'Nov. 2026',
$$• Collected and publicly released 1,000 real-world robot demonstration episodes at 30 Hz using SO-ARM leader–follower teleoperation.
• Recorded multi-view RGB observations (2–3 cameras, 640 × 480) alongside 6-dimensional joint/gripper states and actions for VLA learning.
• Configured the multi-camera recording setup and published the datasets on Hugging Face in LeRobot v3.0 format.$$),

-- Programming skills
('skills', 1, 'Python and AI, Machine Learning, Deep Learning Practice for Image and NLP, Image Processing, AI Systems', 'Python (PyTorch)', '', ''),
('skills', 2, 'Object-Oriented Programming, Computer Applications, Programming', 'C / C++', '', ''),
('skills', 3, 'Statistics', 'MATLAB', '', ''),
('skills', 4, 'Reinforcement learning for language models using GRPO', 'Verl', '', ''),
('skills', 5, 'Robot demonstration data collection and vision-language-action (VLA) policy training and evaluation', 'LeRobot', '', ''),

-- Awards & honors
('awards', 1, 'Grand Prize (1st Place), AI SW Convergence Presentation Competition', 'Seoul, S. Korea', '2025', ''),
('awards', 2, 'Top Excellence Award (1st Place), Da Vinci Creative Credit System: Aesthetics of Vibration', 'Seoul, S. Korea', '2025', ''),
('awards', 3, 'Top Excellence Award (2nd Place), Open Source SW & AI Deep Learning Hackathon', 'Seoul, S. Korea', '2025', ''),
('awards', 4, 'Excellence Award (Tutoring), Manufacturing Process Analysis & Smart Factory Seminar', 'Seoul, S. Korea', '2025', ''),
('awards', 5, 'Encouragement Award, 26th National University Student Model Aircraft Design Competition: Fixed-wing Scale', 'Sacheon, S. Korea', '2025', ''),
('awards', 6, 'Excellence Award (ALCP), Self-Directed Learning Community: Glider Optimization', 'Seoul, S. Korea', '2024', '');

-- Projects
insert into public.projects (slug, sort_order, title, period, summary, approach, results, technologies, media) values
('vla-vision-language-adaptation', 1,
 'Data-Efficient VLA Learning through Vision-Language Adaptation', 'Sep. 2026 – Present',
 'Project Lead · Chung-Ang Univ. — Leading research investigating whether robot-specific VLM adaptation improves VLA manipulation performance under a fixed action-data budget.',
$$• Trained and evaluated SmolVLA on 40 LIBERO tasks using 1,693 demonstrations, comparing full fine-tuning with a frozen VLM backbone.
• Built a LeRobot-based SO-ARM101 manipulation pipeline, integrating calibration, multi-camera demonstration collection (1,000 real-world episodes), policy training, and deployment.$$,
$$• Achieved 77.0% success with a frozen VLM versus 77.25% with full fine-tuning, reducing trainable parameters from 393M to 100M.

Project page: From General VLM to Robot-Specific VLA$$,
 array['SmolVLA', 'LIBERO', 'LeRobot', 'SO-ARM101', 'PyTorch'],
 '[{"path": "/projects/so-arm-101.jpg", "type": "image", "caption": "신후, 민재, 예준, 홍자바오, 동현 — SO-ARM101"}]'::jsonb),

('vlm-adaptive-curricula', 2,
 'Data-Efficient VLM Post-Training with Adaptive Curricula', 'May 2026 – Sep. 2026',
 'Undergraduate Researcher · Chung-Ang Univ.',
$$• Designed an adaptive curriculum that allocates training samples across image clusters and self-supervised visual tasks based on model feedback.
• Conducted GRPO-based VLM post-training, comparing curriculum vs. random sampling on seven image-understanding benchmarks.
• Developed video temporal-ordering tasks and evaluated their transfer to video understanding and reasoning benchmarks.$$,
 '', array['GRPO', 'Verl', 'VLM'], '[]'::jsonb),

('drone-motor-fault-diagnosis', 3,
 'AI-based Fault Diagnosis for Drone Motors using Vibration Signals', 'Sep. 2025 – Nov. 2025',
 'Lead Researcher · Chung-Ang Univ. — Grand Prize Winner',
$$• Developed an end-to-end diagnostic system to detect mechanical faults and aerodynamic asymmetry in drone motors.
• Designed and fabricated a custom testbed to acquire high-fidelity time-series vibration data from motor-propeller units.
• Transformed raw vibration signals into Spectrograms to analyze the physical correlation between frequency patterns and failure modes.
• Implemented a lightweight CNN model with prompt-based data augmentation, ensuring robust performance in high-noise environments.$$,
 'Grand Prize (1st Place), AI SW Convergence Presentation Competition 2025', array['CNN', 'Spectrogram', 'Vibration Analysis'], '[]'::jsonb),

('heranet-fake-news-detection', 4,
 'HERANet: Hierarchical LSTM for Fake News Detection', 'Oct. 2025 – Nov. 2025',
 'Main Developer · Deep Diving Team — Top Excellence Award (2nd Place)',
$$• Built a Hierarchical LSTM capturing paragraph-level context for long-form article classification, compared against PLM baselines.
• Proposed epoch-scheduled Token Noise Augmentation to prevent overfitting on small-scale datasets.$$,
 'Top Excellence Award (2nd Place), Open Source SW & AI Deep Learning Hackathon 2025', array['LSTM', 'NLP'], '[]'::jsonb),

('fem-mechanical-systems', 5,
 'Test Design and FEM Analysis of Mechanical Systems', 'Sep. 2025 – Dec. 2025',
 'Simulation & Analysis Lead · Da Vinci Creative Credit — Top Excellence Award, Center for Teaching and Learning, CAU',
$$• Performed Finite Element Method (FEM) simulations using Autodesk Fusion 360 to investigate the structural integrity of test structures.
• Bridged the gap between virtual design and physical reality by correlating simulation results with experimental vibration test data.
• Optimized design parameters based on stress distribution and resonance frequency analysis.$$,
 '', array['FEM', 'Autodesk Fusion 360'], '[]'::jsonb),

('glider-wing-optimization', 6,
 'Aerodynamic Optimization of Glider Wing Profiles', 'Sep. 2024 – Dec. 2024',
 'Research Lead · ALCP (Self-Directed Learning Community) — Excellence Award, Center for Teaching and Learning, CAU',
$$• Maximized lift-to-drag ratios through the numerical optimization of airfoil geometries and design parameters.
• Validated theoretical lift coefficients (CL) by conducting empirical flight tests and sensitivity analysis on stability parameters.$$,
 '', array['Aerodynamics', 'Airfoil Optimization'], '[]'::jsonb)
on conflict (slug) do update set
  sort_order = excluded.sort_order, title = excluded.title, period = excluded.period,
  summary = excluded.summary, approach = excluded.approach, results = excluded.results,
  technologies = excluded.technologies, media = excluded.media;
