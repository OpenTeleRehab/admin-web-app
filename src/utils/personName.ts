// The characters Keycloak's "person-name-prohibited-characters" validator refuses in a first or last name.
// Keep in sync with App\Rules\PersonName in therapist-service.
// eslint-disable-next-line no-control-regex
const PROHIBITED_CHARACTERS = /[<>&"$%!#?§;*~/\\|^=[\]{}()\x00-\x1F\x7F]/;

export const hasProhibitedNameCharacters = (name: string) => PROHIBITED_CHARACTERS.test(name);

// react-hook-form rules for a first or last name input
export const getPersonNameRules = (field: 'first_name' | 'last_name', t: (id: string) => string) => ({
  required: t(`error.${field}`),
  validate: {
    notBlank: (value: any) => !!value?.trim() || t(`error.${field}`),
    allowedCharacters: (value: any) => !hasProhibitedNameCharacters(value) || t(`error_message.${field}_invalid_characters`)
  }
});
