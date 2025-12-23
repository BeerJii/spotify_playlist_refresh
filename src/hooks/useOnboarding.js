import { useState, useEffect } from 'react'

export default function useOnboarding() {
  const [isOpen, setIsOpen] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)

  useEffect(() => {
    // Check if this is a first-time visitor
    const clientId = localStorage.getItem('spotify_client_id')
    const hasSeenOnboarding = localStorage.getItem('onboarding_seen')

    // Show onboarding if no client ID and haven't seen onboarding before
    if (!clientId && hasSeenOnboarding !== 'true') {
      setIsOpen(true)
    }
  }, [])

  const closeModal = () => {
    setIsOpen(false)
    setCurrentStep(0)
  }

  const skipOnboarding = () => {
    localStorage.setItem('onboarding_seen', 'true')
    closeModal()
  }

  const nextStep = () => {
    setCurrentStep(prev => prev + 1)
  }

  const prevStep = () => {
    setCurrentStep(prev => Math.max(0, prev - 1))
  }

  const completeOnboarding = () => {
    localStorage.setItem('onboarding_seen', 'true')
    closeModal()
  }

  const reopenOnboarding = () => {
    setCurrentStep(0)
    setIsOpen(true)
  }

  return {
    isOpen,
    currentStep,
    closeModal,
    skipOnboarding,
    nextStep,
    prevStep,
    completeOnboarding,
    reopenOnboarding
  }
}
