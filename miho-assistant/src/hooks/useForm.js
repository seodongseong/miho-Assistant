import { useState, useCallback, useMemo } from 'react';

/**
 * useForm 커스텀 훅
 * 폼 상태 관리, 유효성 검사, 제출 처리를 담당
 * 
 * @param {Object} options
 * @param {Object} options.initialValues - 폼 필드 초기값
 * @param {Object} options.validationRules - 각 필드별 유효성 검사 규칙
 * @param {Function} options.onSubmit - 폼 제출 시 호출할 함수
 * @returns {Object} 폼 상태와 핸들러 함수들
 */
function useForm({ initialValues = {}, validationRules = {}, onSubmit }) {
  // 폼 필드 값 상태
  const [formValues, setFormValues] = useState(initialValues);
  
  // 필드별 에러 메시지 상태
  const [fieldErrors, setFieldErrors] = useState({});
  
  // 필드별 터치 상태 (blur 이벤트 발생 여부)
  const [touchedFields, setTouchedFields] = useState({});
  
  // 폼 제출 상태
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // 폼 제출 에러
  const [submitError, setSubmitError] = useState(null);

  /**
   * 단일 필드 유효성 검사
   */
  const validateField = useCallback((fieldName, value) => {
    const rules = validationRules[fieldName];
    if (!rules) return '';

    for (const rule of rules) {
      const error = rule(value, formValues);
      if (error) return error;
    }
    return '';
  }, [validationRules, formValues]);

  /**
   * 모든 필드 유효성 검사
   */
  const validateAllFields = useCallback(() => {
    const errors = {};
    let isValid = true;

    Object.keys(validationRules).forEach((fieldName) => {
      const error = validateField(fieldName, formValues[fieldName]);
      if (error) {
        errors[fieldName] = error;
        isValid = false;
      }
    });

    setFieldErrors(errors);
    return isValid;
  }, [validateField, validationRules, formValues]);

  /**
   * 필드 값 변경 핸들러
   */
  const handleChange = useCallback((event) => {
    const { name, value, type, checked } = event.target;
    const fieldValue = type === 'checkbox' ? checked : value;

    setFormValues((prev) => ({
      ...prev,
      [name]: fieldValue,
    }));

    // 이미 터치된 필드면 실시간 유효성 검사
    if (touchedFields[name]) {
      const error = validateField(name, fieldValue);
      setFieldErrors((prev) => ({
        ...prev,
        [name]: error,
      }));
    }

    // 제출 에러 초기화
    setSubmitError(null);
  }, [touchedFields, validateField]);

  /**
   * 필드 blur 핸들러 (터치 상태 설정 및 유효성 검사)
   */
  const handleBlur = useCallback((event) => {
    const { name, value } = event.target;

    setTouchedFields((prev) => ({
      ...prev,
      [name]: true,
    }));

    const error = validateField(name, value);
    setFieldErrors((prev) => ({
      ...prev,
      [name]: error,
    }));
  }, [validateField]);

  /**
   * 특정 필드 값 직접 설정
   */
  const setFieldValue = useCallback((fieldName, value) => {
    setFormValues((prev) => ({
      ...prev,
      [fieldName]: value,
    }));
  }, []);

  /**
   * 특정 필드 에러 직접 설정
   */
  const setFieldError = useCallback((fieldName, error) => {
    setFieldErrors((prev) => ({
      ...prev,
      [fieldName]: error,
    }));
  }, []);

  /**
   * 폼 제출 핸들러
   */
  const handleSubmit = useCallback(async (event) => {
    event?.preventDefault();

    // 모든 필드를 터치 상태로 설정
    const allTouched = Object.keys(initialValues).reduce((acc, key) => {
      acc[key] = true;
      return acc;
    }, {});
    setTouchedFields(allTouched);

    // 유효성 검사
    const isValid = validateAllFields();
    if (!isValid) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await onSubmit(formValues);
    } catch (error) {
      setSubmitError(error.message || '제출 중 오류가 발생했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  }, [formValues, initialValues, validateAllFields, onSubmit]);

  /**
   * 폼 초기화
   */
  const resetForm = useCallback(() => {
    setFormValues(initialValues);
    setFieldErrors({});
    setTouchedFields({});
    setSubmitError(null);
    setIsSubmitting(false);
  }, [initialValues]);

  /**
   * 폼이 유효한지 여부 (모든 필드 에러가 없음)
   */
  const isFormValid = useMemo(() => {
    return Object.values(fieldErrors).every((error) => !error) &&
           Object.keys(validationRules).every((field) => {
             const value = formValues[field];
             return !validateField(field, value);
           });
  }, [fieldErrors, validationRules, formValues, validateField]);

  /**
   * 폼이 수정되었는지 여부
   */
  const isFormDirty = useMemo(() => {
    return Object.keys(initialValues).some(
      (key) => formValues[key] !== initialValues[key]
    );
  }, [formValues, initialValues]);

  /**
   * 개별 필드에 바인딩할 props 생성
   */
  const getFieldProps = useCallback((fieldName) => ({
    name: fieldName,
    value: formValues[fieldName] || '',
    onChange: handleChange,
    onBlur: handleBlur,
    error: touchedFields[fieldName] ? fieldErrors[fieldName] : '',
  }), [formValues, handleChange, handleBlur, touchedFields, fieldErrors]);

  return {
    // 상태
    values: formValues,
    errors: fieldErrors,
    touched: touchedFields,
    isSubmitting,
    submitError,
    isFormValid,
    isFormDirty,

    // 핸들러
    handleChange,
    handleBlur,
    handleSubmit,
    
    // 유틸리티
    setFieldValue,
    setFieldError,
    resetForm,
    getFieldProps,
    validateField,
    validateAllFields,
  };
}

export default useForm;





