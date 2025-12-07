import { Hammer, Sun, ChefHat, Bath, AppWindow, DoorOpen } from 'lucide-react';

export const PROJECT_TYPES = [
    {
        id: 'roofing',
        label: 'Roofing',
        icon: Hammer,
        description: 'Replace or repair your roof with premium materials.',
        questions: [
            {
                id: 'roof_material',
                type: 'choice',
                label: 'What material are you interested in?',
                options: [
                    { label: 'Asphalt Shingles', value: 'asphalt', pricePerSqFt: 5.50 },
                    { label: 'Metal Seam', value: 'metal', pricePerSqFt: 12.00 },
                    { label: 'Clay/Concrete Tile', value: 'tile', pricePerSqFt: 18.00 },
                    { label: 'Slate', value: 'slate', pricePerSqFt: 25.00 }
                ]
            },
            {
                id: 'story_count',
                type: 'choice',
                label: 'How many stories is your home?',
                options: [
                    { label: '1 Story', value: '1', multiplier: 1.0 },
                    { label: '2 Stories', value: '2', multiplier: 1.15 },
                    { label: '3+ Stories', value: '3+', multiplier: 1.3 }
                ]
            },
            {
                id: 'home_sqft',
                type: 'number',
                label: 'Estimated Square Footage of Home footprint',
                placeholder: 'e.g. 2000',
                min: 500,
                max: 10000
            }
        ]
    },
    {
        id: 'solar',
        label: 'Solar',
        icon: Sun,
        description: 'Reduce energy bills with a custom solar array.',
        questions: [
            {
                id: 'bill_avg',
                type: 'number',
                label: 'Average Monthly Electric Bill ($)',
                placeholder: 'e.g. 150',
                min: 0
            },
            {
                id: 'roof_shade',
                type: 'choice',
                label: 'How much shade does your roof get?',
                options: [
                    { label: 'No Shade', value: 'none', efficiency: 1.0 },
                    { label: 'Partial Shade', value: 'partial', efficiency: 0.8 },
                    { label: 'Heavy Shade', value: 'heavy', efficiency: 0.6 }
                ]
            }
        ]
    },
    {
        id: 'kitchen',
        label: 'Kitchen Remodel',
        icon: ChefHat,
        description: 'Transform your kitchen into a culinary masterpiece.',
        questions: [
            {
                id: 'kitchen_size',
                type: 'choice',
                label: 'Kitchen Size',
                options: [
                    { label: 'Small (<70 sqft)', value: 'small', basePrice: 25000 },
                    { label: 'Medium (70-150 sqft)', value: 'medium', basePrice: 45000 },
                    { label: 'Large (150+ sqft)', value: 'large', basePrice: 75000 }
                ]
            },
            {
                id: 'finish_level',
                type: 'choice',
                label: 'Desired Finish Quality',
                options: [
                    { label: 'Standard', value: 'standard', multiplier: 1.0 },
                    { label: 'Premium', value: 'premium', multiplier: 1.5 },
                    { label: 'Luxury', value: 'luxury', multiplier: 2.2 }
                ]
            }
        ]
    },
    {
        id: 'bathroom',
        label: 'Bathroom Remodel',
        icon: Bath,
        description: 'Create a spa-like retreat in your home.',
        questions: [
            {
                id: 'bath_type',
                type: 'choice',
                label: 'Type of Bathroom',
                options: [
                    { label: 'Powder Room (Half Bath)', value: 'half', basePrice: 10000 },
                    { label: 'Full Bath (Guest)', value: 'full', basePrice: 18000 },
                    { label: 'Master Suite', value: 'master', basePrice: 35000 }
                ]
            }
        ]
    },
    {
        id: 'windows',
        label: 'Windows',
        icon: AppWindow,
        description: 'Energy efficient windows for comfort and style.',
        questions: [
            {
                id: 'window_count',
                type: 'number',
                label: 'Number of Windows',
                placeholder: 'e.g. 10',
                min: 1
            }
        ]
    },
    {
        id: 'doors',
        label: 'Doors',
        icon: DoorOpen,
        description: 'Secure and beautiful entryways.',
        questions: [
            {
                id: 'door_type',
                type: 'choice',
                label: 'Door Type',
                options: [
                    { label: 'Entry Door', value: 'entry', basePrice: 2500 },
                    { label: 'Patio Sliders', value: 'patio', basePrice: 4000 },
                    { label: 'French Doors', value: 'french', basePrice: 5500 }
                ]
            }
        ]
    }
];
