// ============================================================
// Resume Controller — Full CRUD for resumes
// ============================================================
const supabase = require('../config/supabaseClient');

// @desc    Create a new resume
// @route   POST /api/resume/create
// @access  Private
const createResume = async (req, res) => {
  try {
    const resumeData = {
      user_id: req.user.id,
      title: req.body.title || 'Untitled Resume',
      personal_info: req.body.personalInfo || {},
      summary: req.body.summary || '',
      education: req.body.education || [],
      skills: req.body.skills || [],
      experience: req.body.experience || [],
      projects: req.body.projects || [],
      certifications: req.body.certifications || [],
      selected_template: req.body.selectedTemplate || 'modern',
    };

    const { data: resume, error } = await supabase
      .from('resumes')
      .insert([resumeData])
      .select()
      .single();

    if (error) throw error;
    
    // Map to frontend expectation
    resume._id = resume.id;
    resume.userId = resume.user_id;

    res.status(201).json(resume);
  } catch (error) {
    console.error('Create resume error:', error.message);
    res.status(500).json({ message: 'Server error creating resume' });
  }
};

// @desc    Get all resumes for the logged-in user
// @route   GET /api/resume/all
// @access  Private
const getAllResumes = async (req, res) => {
  try {
    const { data: resumes, error } = await supabase
      .from('resumes')
      .select('*')
      .eq('user_id', req.user.id)
      .order('updated_at', { ascending: false });

    if (error) throw error;
    
    // Mongoose mapped _id automatically
    const mappedResumes = resumes.map(r => ({
      ...r,
      _id: r.id,
      userId: r.user_id,
      personalInfo: r.personal_info,
      selectedTemplate: r.selected_template,
      createdAt: r.created_at,
      updatedAt: r.updated_at
    }));

    res.json(mappedResumes);
  } catch (error) {
    console.error('Get all resumes error:', error.message);
    res.status(500).json({ message: 'Server error fetching resumes' });
  }
};

// @desc    Get a single resume by ID
// @route   GET /api/resume/:id
// @access  Private
const getResume = async (req, res) => {
  try {
    const { data: resume, error } = await supabase
      .from('resumes')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error || !resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    // Ensure the resume belongs to the logged-in user
    if (resume.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to access this resume' });
    }

    // Mongoose mapping
    const mappedResume = {
      ...resume,
      _id: resume.id,
      userId: resume.user_id,
      personalInfo: resume.personal_info,
      selectedTemplate: resume.selected_template,
      createdAt: resume.created_at,
      updatedAt: resume.updated_at
    };

    res.json(mappedResume);
  } catch (error) {
    console.error('Get resume error:', error.message);
    res.status(500).json({ message: 'Server error fetching resume' });
  }
};

// @desc    Update a resume
// @route   PUT /api/resume/update/:id
// @access  Private
const updateResume = async (req, res) => {
  try {
    const { data: resume, error: fetchError } = await supabase
      .from('resumes')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();

    if (fetchError || !resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    // Ensure ownership
    if (resume.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this resume' });
    }

    // Map camelCase to snake_case for DB
    const updateData = {};
    if (req.body.title !== undefined) updateData.title = req.body.title;
    if (req.body.personalInfo !== undefined) updateData.personal_info = req.body.personalInfo;
    if (req.body.summary !== undefined) updateData.summary = req.body.summary;
    if (req.body.education !== undefined) updateData.education = req.body.education;
    if (req.body.skills !== undefined) updateData.skills = req.body.skills;
    if (req.body.experience !== undefined) updateData.experience = req.body.experience;
    if (req.body.projects !== undefined) updateData.projects = req.body.projects;
    if (req.body.certifications !== undefined) updateData.certifications = req.body.certifications;
    if (req.body.selectedTemplate !== undefined) updateData.selected_template = req.body.selectedTemplate;

    const { data: updatedResume, error: updateError } = await supabase
      .from('resumes')
      .update(updateData)
      .eq('id', req.params.id)
      .select()
      .single();

    if (updateError) throw updateError;
    
    // Mongoose mapping
    const mappedResume = {
      ...updatedResume,
      _id: updatedResume.id,
      userId: updatedResume.user_id,
      personalInfo: updatedResume.personal_info,
      selectedTemplate: updatedResume.selected_template,
      createdAt: updatedResume.created_at,
      updatedAt: updatedResume.updated_at
    };

    res.json(mappedResume);
  } catch (error) {
    console.error('Update resume error:', error.message);
    res.status(500).json({ message: 'Server error updating resume' });
  }
};

// @desc    Delete a resume
// @route   DELETE /api/resume/delete/:id
// @access  Private
const deleteResume = async (req, res) => {
  try {
    const { data: resume, error: fetchError } = await supabase
      .from('resumes')
      .select('user_id')
      .eq('id', req.params.id)
      .maybeSingle();

    if (fetchError || !resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    // Ensure ownership
    if (resume.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this resume' });
    }

    await supabase.from('resumes').delete().eq('id', req.params.id);

    res.json({ message: 'Resume deleted successfully' });
  } catch (error) {
    console.error('Delete resume error:', error.message);
    res.status(500).json({ message: 'Server error deleting resume' });
  }
};

module.exports = { createResume, getAllResumes, getResume, updateResume, deleteResume };
