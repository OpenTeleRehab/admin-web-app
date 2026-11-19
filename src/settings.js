const acceptImageTypes = 'image/gif, image/jpeg, image/jpg, image/png';

const settings = {
  date_format: 'DD/MM/YYYY',
  datetime_format: 'DD/MM/YYYY HH:mm:ss',
  textMaxLength: 255,
  phoneCodeMaxLength: 3,
  isoCodeLength: 2,
  genders: {
    options: [
      { text: 'Male', value: 'male' },
      { text: 'Female', value: 'female' },
      { text: 'Other', value: 'other' }
    ]
  },
  platforms: {
    options: [
      { text: 'common.admin_portal', value: 'admin_portal' },
      { text: 'common.therapist_portal', value: 'therapist_portal' },
      { text: 'common.patient_app', value: 'patient_app' }
    ]
  },
  contentTypes: {
    options: [
      { text: 'Activities', value: 'activities' },
      { text: 'Preset Treatment', value: 'preset_treatment' }
    ]
  },
  educationMaterial: {
    maxFileSize: 100, // MB
    acceptFileTypes: `audio/*, video/*, .pdf, ${acceptImageTypes}`
  },
  exercise: {
    acceptFileTypes: `audio/*, video/*, ${acceptImageTypes}`
  },
  question: {
    acceptImageTypes: acceptImageTypes
  },
  tinymce: {
    height: 500,
    plugins: 'advlist autolink lists link image code charmap preview anchor searchreplace visualblocks fullscreen insertdatetime media table help wordcount',
    contentStyle: 'body { font-size:14px; }',
    toolbar: 'undo redo | blocks | bold italic backcolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | removeformat | link image | code | help',
    relativeUrls: false,
    removeScriptHost: false
  },
  minAge: 0,
  maxAge: 80,
  ageGap: 10,
  noteMaxLength: 50,
  autoTranslationExceptions: ['en', 'km', 'vi']
};

export default settings;
