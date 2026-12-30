// Shape of the therapists held in the redux therapist store
export interface ITherapist {
  id: number;
  identity: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  dial_code?: string;
  enabled: number;
  country_id: number;
  clinic_id: number;
  profession_id?: number;
  language_id?: number;
  limit_patient?: number;
  last_login?: string;
}

export interface ITherapistForm {
  email: string;
  phone: string;
  dial_code?: string;
  first_name: string;
  last_name: string;
  limit_patient: string;
  language_id: number | '';
  profession: number | '';
}
