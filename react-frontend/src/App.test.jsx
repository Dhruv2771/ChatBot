import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import axios from 'axios';
import App from './App';

// Mock axios so no real HTTP calls are made
vi.mock('axios');

const mockApiResponse = {
    data: {
        query: 'samsung phone',
        total_results: 20,
        cheapest: {
            name: 'Samsung Galaxy M14',
            brand: 'Samsung',
            price: '₹10,999',
            rating: 4.1,
            source: 'Flipkart',
            url: 'https://flipkart.com/samsung-galaxy-m14',
        },
        price_comparison: {
            flipkart_cheapest: '₹10,999',
            amazon_cheapest: '₹11,499',
            cheaper_on: 'Flipkart',
            you_save: '₹500',
        },
        all_results: [
            {
                name: 'Samsung Galaxy M14',
                brand: 'Samsung',
                price: '₹10,999',
                source: 'Flipkart',
                rating: 4.1,
                url: 'https://flipkart.com/samsung-galaxy-m14',
            },
            {
                name: 'Samsung Galaxy A15',
                brand: 'Samsung',
                price: '₹13,499',
                source: 'Amazon',
                rating: 4.3,
                url: 'https://amazon.in/samsung-galaxy-a15',
            },
        ],
    },
};

describe('App — UI Rendering', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders the header with SmartBuy AI Agent title', () => {
        render(<App />);
        expect(screen.getByText('SmartBuy AI Agent')).toBeInTheDocument();
    });

    it('shows welcome message on load', () => {
        render(<App />);
        expect(screen.getByText(/AI Price Comparison Assistant/i)).toBeInTheDocument();
    });

    it('renders the search input field', () => {
        render(<App />);
        expect(screen.getByPlaceholderText(/find me the best laptop/i)).toBeInTheDocument();
    });

    it('renders the send button', () => {
        render(<App />);
        const button = screen.getByRole('button');
        expect(button).toBeInTheDocument();
    });

    it('send button is disabled when input is empty', () => {
        render(<App />);
        const button = screen.getByRole('button');
        expect(button).toBeDisabled();
    });
});

describe('App — User Interaction', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('enables the send button when user types a query', async () => {
        render(<App />);
        const input = screen.getByPlaceholderText(/find me the best laptop/i);
        const button = screen.getByRole('button');

        await userEvent.type(input, 'samsung phone');
        expect(button).not.toBeDisabled();
    });

    it('clears input after form submission', async () => {
        axios.post.mockResolvedValueOnce(mockApiResponse);
        render(<App />);

        const input = screen.getByPlaceholderText(/find me the best laptop/i);
        await userEvent.type(input, 'samsung phone');
        fireEvent.submit(input.closest('form'));

        await waitFor(() => {
            expect(input.value).toBe('');
        });
    });

    it('displays user message in chat after submission', async () => {
        axios.post.mockResolvedValueOnce(mockApiResponse);
        render(<App />);

        const input = screen.getByPlaceholderText(/find me the best laptop/i);
        await userEvent.type(input, 'samsung phone');
        fireEvent.submit(input.closest('form'));

        await waitFor(() => {
            expect(screen.getByText('samsung phone')).toBeInTheDocument();
        });
    });
});

describe('App — API Success Response', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('calls axios.post with correct URL and payload', async () => {
        axios.post.mockResolvedValueOnce(mockApiResponse);
        render(<App />);

        const input = screen.getByPlaceholderText(/find me the best laptop/i);
        await userEvent.type(input, 'samsung phone');
        fireEvent.submit(input.closest('form'));

        await waitFor(() => {
            expect(axios.post).toHaveBeenCalledWith(
                'http://localhost:5000/chat',
                { query: 'samsung phone' }
            );
        });
    });

    it('displays result count from API response', async () => {
        axios.post.mockResolvedValueOnce(mockApiResponse);
        render(<App />);

        const input = screen.getByPlaceholderText(/find me the best laptop/i);
        await userEvent.type(input, 'samsung phone');
        fireEvent.submit(input.closest('form'));

        await waitFor(() => {
            expect(screen.getByText(/20 results/i)).toBeInTheDocument();
        });
    });
});

describe('App — API Error Handling', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('shows error message when backend is unreachable', async () => {
        axios.post.mockRejectedValueOnce(new Error('Network Error'));
        render(<App />);

        const input = screen.getByPlaceholderText(/find me the best laptop/i);
        await userEvent.type(input, 'samsung phone');
        fireEvent.submit(input.closest('form'));

        await waitFor(() => {
            expect(screen.getByText(/couldn't connect to the server/i)).toBeInTheDocument();
        });
    });
});
