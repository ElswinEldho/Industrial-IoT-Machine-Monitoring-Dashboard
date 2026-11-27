import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import { baseApi } from '@/services/api/baseApi';
import { machinesUiReducer } from '@/features/machines/store/machinesUiSlice';
import { ToastProvider } from '@/providers';
import { DashboardPage } from '../components/DashboardPage';

const SEED_FLOORS = [
  {
    id: 'FL-1',
    name: 'Assembly Floor 1',
    description: 'Primary assembly',
    createdAt: '2026-07-23T08:00:00Z',
    totalMachines: 2,
    runningCount: 1,
    idleCount: 0,
    faultCount: 1,
  },
];

const SEED_MACHINES = [
  {
    id: 'M-101',
    name: 'CNC Lathe 1',
    status: 'running',
    temperature: 68,
    vibration: 2.1,
    lastUpdated: '2026-07-23T09:00:00Z',
    floorId: 'FL-1',
  },
  {
    id: 'M-102',
    name: 'Hydraulic Press',
    status: 'fault',
    temperature: 92,
    vibration: 6.8,
    lastUpdated: '2026-07-23T09:01:00Z',
    floorId: 'FL-1',
  },
  {
    id: 'M-103',
    name: 'Conveyor Belt A',
    status: 'idle',
    temperature: 40,
    vibration: 0.3,
    lastUpdated: '2026-07-23T09:02:00Z',
    floorId: null,
  },
  {
    id: 'M-104',
    name: 'Welding Robot',
    status: 'running',
    temperature: 75,
    vibration: 3.4,
    lastUpdated: '2026-07-23T09:03:00Z',
    floorId: null,
  },
];

function createTestStore() {
  return configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      machinesUi: machinesUiReducer,
    },
    middleware: (getDefault) => getDefault().concat(baseApi.middleware),
  });
}

function renderDashboard() {
  const store = createTestStore();
  return render(
    <Provider store={store}>
      <ToastProvider>
        <MemoryRouter>
          <DashboardPage />
        </MemoryRouter>
      </ToastProvider>
    </Provider>
  );
}

describe('DashboardPage, Floors & Machines Workflow', () => {
  let currentMachines;
  let currentFloors;

  beforeEach(() => {
    window.localStorage.clear();
    currentMachines = SEED_MACHINES.map((m) => ({ ...m }));
    currentFloors = SEED_FLOORS.map((f) => ({ ...f }));

    global.fetch = vi.fn(async (input, init) => {
      const url = typeof input === 'string' ? input : input.url;
      const method = (init?.method || (typeof input !== 'string' ? input.method : 'GET')).toUpperCase();
      let body = null;
      if (init?.body) {
        body = JSON.parse(init.body);
      } else if (typeof input !== 'string' && method !== 'GET' && method !== 'DELETE') {
        body = await input.clone().json().catch(() => null);
      }

      if (url.endsWith('/floors') && method === 'GET') {
        const enriched = currentFloors.map((f) => {
          const fm = currentMachines.filter((m) => m.floorId === f.id);
          return {
            ...f,
            totalMachines: fm.length,
            runningCount: fm.filter((m) => m.status === 'running').length,
            idleCount: fm.filter((m) => m.status === 'idle').length,
            faultCount: fm.filter((m) => m.status === 'fault').length,
          };
        });
        return new Response(JSON.stringify({ success: true, data: enriched }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (url.endsWith('/floors') && method === 'POST') {
        if (currentFloors.some((f) => f.id === body.id)) {
          return new Response(JSON.stringify({ success: false, error: { message: `Floor with ID '${body.id}' already exists.` } }), {
            status: 409,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        const created = { ...body, createdAt: '2026-07-23T10:00:00Z', totalMachines: 0, runningCount: 0, idleCount: 0, faultCount: 0 };
        currentFloors.push(created);
        return new Response(JSON.stringify({ success: true, data: created }), {
          status: 201,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (url.endsWith('/machines') && method === 'GET') {
        return new Response(JSON.stringify({ success: true, data: currentMachines }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (url.endsWith('/machines') && method === 'POST') {
        if (currentMachines.some((m) => m.id === body.id)) {
          return new Response(JSON.stringify({ success: false, error: { message: `Machine with ID '${body.id}' already exists.` } }), {
            status: 409,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        const created = { ...body, lastUpdated: '2026-07-23T10:00:00Z' };
        currentMachines.push(created);
        return new Response(JSON.stringify({ success: true, data: created }), {
          status: 201,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (url.includes('/machines/M-102/acknowledge') && method === 'PATCH') {
        currentMachines = currentMachines.map((m) =>
          m.id === 'M-102'
            ? { ...m, isAcknowledged: true, acknowledgedAt: '2026-07-23T10:00:00Z' }
            : m
        );
        const updated = currentMachines.find((m) => m.id === 'M-102');
        return new Response(JSON.stringify({ success: true, data: updated }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (url.includes('/machines/M-102/status') && method === 'PATCH') {
        currentMachines = currentMachines.map((m) =>
          m.id === 'M-102' ? { ...m, status: body.status, lastUpdated: '2026-07-23T10:00:00Z' } : m
        );
        const updated = currentMachines.find((m) => m.id === 'M-102');
        return new Response(JSON.stringify({ success: true, data: updated }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (url.endsWith('/floors/FL-2') && method === 'DELETE') {
        currentFloors = currentFloors.filter((f) => f.id !== 'FL-2');
        return new Response(JSON.stringify({ success: true, data: { id: 'FL-2' } }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      const deleteMachineMatch = url.match(/\/machines\/([^/]+)$/);
      if (deleteMachineMatch && method === 'DELETE') {
        const machineId = deleteMachineMatch[1];
        currentMachines = currentMachines.filter((m) => m.id !== machineId);
        return new Response(JSON.stringify({ success: true, data: { id: machineId } }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({ success: false, error: { message: 'Not found' } }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    });
  });

  it('shows loading state initially and then renders floors and all 4 seeded machines', async () => {
    renderDashboard();
    expect(screen.getByText(/Loading machines/i)).toBeInTheDocument();

    expect(await screen.findByText('CNC Lathe 1')).toBeInTheDocument();
    expect(screen.getByText('Hydraulic Press')).toBeInTheDocument();
    expect(screen.getByText('Conveyor Belt A')).toBeInTheDocument();
    expect(screen.getByText('Welding Robot')).toBeInTheDocument();
    expect(screen.getAllByText('Assembly Floor 1').length).toBeGreaterThanOrEqual(1);
  });

  it('shows error state when API fails', async () => {
    global.fetch = vi.fn(async () =>
      new Response(JSON.stringify({ success: false, error: { message: 'Server unavailable' } }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    renderDashboard();
    expect(await screen.findByText('Failed to load machines')).toBeInTheDocument();
  });

  it('shows empty state when backend returns no machines', async () => {
    currentMachines = [];
    renderDashboard();
    expect(await screen.findByText('No machines available')).toBeInTheDocument();
  });

  it('filters machines by search query, floor, and status simultaneously', async () => {
    const user = userEvent.setup();
    renderDashboard();
    await screen.findByText('CNC Lathe 1');

    const floorSelect = screen.getByLabelText('Filter by floor');
    await user.selectOptions(floorSelect, 'unassigned');
    expect(screen.getByText('Conveyor Belt A')).toBeInTheDocument();
    expect(screen.queryByText('CNC Lathe 1')).not.toBeInTheDocument();

    await user.selectOptions(floorSelect, 'all');
    const searchInput = screen.getByLabelText('Search machines by name');
    await user.type(searchInput, 'CNC');
    expect(screen.getByText('CNC Lathe 1')).toBeInTheDocument();
    expect(screen.queryByText('Hydraulic Press')).not.toBeInTheDocument();

    await user.clear(searchInput);
    const statusSelect = screen.getByLabelText('Filter by operating status');
    await user.selectOptions(statusSelect, 'fault');
    expect(screen.getByText('Hydraulic Press')).toBeInTheDocument();
    expect(screen.queryByText('CNC Lathe 1')).not.toBeInTheDocument();
  });

  it('supports Add Floor flow with required validation and duplicate ID error', async () => {
    const user = userEvent.setup();
    renderDashboard();
    await screen.findByText('CNC Lathe 1');

    await user.click(screen.getByRole('button', { name: /Add Floor/i }));
    await user.click(screen.getByRole('button', { name: /Create Floor/i }));
    expect(screen.getByText('Floor ID is required.')).toBeInTheDocument();
    expect(screen.getByText('Floor name is required.')).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('e.g. FL-1'), 'FL-1');
    await user.type(screen.getByPlaceholderText('e.g. Assembly Floor 1'), 'Duplicate Floor');
    await user.click(screen.getByRole('button', { name: /Create Floor/i }));
    expect(await screen.findByText(/already exists/i)).toBeInTheDocument();

    await user.clear(screen.getByPlaceholderText('e.g. FL-1'));
    await user.type(screen.getByPlaceholderText('e.g. FL-1'), 'FL-2');
    await user.click(screen.getByRole('button', { name: /Create Floor/i }));
    expect((await screen.findAllByText('Duplicate Floor')).length).toBeGreaterThanOrEqual(1);
  });

  it('supports Add Machine flow and updates floor and machine lists', async () => {
    const user = userEvent.setup();
    renderDashboard();
    await screen.findByText('CNC Lathe 1');

    await user.click(screen.getByRole('button', { name: /Add Machine/i }));
    await user.type(screen.getByPlaceholderText('e.g. M-105'), 'M-105');
    await user.type(screen.getByPlaceholderText('e.g. CNC Mill 2'), 'CNC Mill 2');
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /^Add Machine$/i }));

    expect(await screen.findByText('CNC Mill 2')).toBeInTheDocument();
  });

  it('shows Acknowledge Fault only for unacknowledged fault machines, keeps status fault, and shows Acknowledged indicator', async () => {
    const user = userEvent.setup();
    renderDashboard();

    await user.click(await screen.findByText('CNC Lathe 1'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Acknowledge Fault/i })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close' }));

    await user.click(screen.getByText('Hydraulic Press'));
    const ackBtn = screen.getByRole('button', { name: /Acknowledge Fault/i });
    expect(ackBtn).toBeInTheDocument();
    await user.click(ackBtn);

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: /Acknowledge Fault/i })).not.toBeInTheDocument();
    });
    expect(within(screen.getByRole('dialog')).getAllByText('Acknowledged').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('1 Fault Detected')).toBeInTheDocument();
  });

  it('supports Machine deletion with confirmation dialog and cancel', async () => {
    const user = userEvent.setup();
    renderDashboard();

    await user.click(await screen.findByText('Conveyor Belt A'));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /^Delete$/i }));
    expect(screen.getByText('Delete Machine?')).toBeInTheDocument();

    // Cancel keeps machine intact
    await user.click(screen.getByRole('button', { name: /^Cancel$/i }));
    expect(screen.getAllByText('Conveyor Belt A').length).toBeGreaterThanOrEqual(1);

    // Confirm deletes machine
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /^Delete$/i }));
    await user.click(screen.getByRole('button', { name: /Delete Machine/i }));

    await waitFor(() => {
      expect(screen.queryByText('Conveyor Belt A')).not.toBeInTheDocument();
    });
  });

  it('blocks deleting a non-empty floor and allows deleting an empty floor', async () => {
    const user = userEvent.setup();
    renderDashboard();
    await screen.findByText('CNC Lathe 1');

    // Non-empty floor FL-1 cannot be deleted
    await user.click(screen.getByRole('button', { name: /Delete Assembly Floor 1/i }));
    expect(screen.getByText('Cannot Delete Floor')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Close$/i }));

    // Create empty floor FL-2 and delete it
    await user.click(screen.getByRole('button', { name: /Add Floor/i }));
    await user.type(screen.getByPlaceholderText('e.g. FL-1'), 'FL-2');
    await user.type(screen.getByPlaceholderText('e.g. Assembly Floor 1'), 'Empty Floor');
    await user.click(screen.getByRole('button', { name: /Create Floor/i }));
    expect((await screen.findAllByText('Empty Floor')).length).toBeGreaterThanOrEqual(1);

    await user.click(screen.getByRole('button', { name: /Delete Empty Floor/i }));
    expect(screen.getByText('Delete Floor?')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Delete Floor/i }));

    await waitFor(() => {
      expect(screen.queryByText('Empty Floor')).not.toBeInTheDocument();
    });
  });

  it('toggles collapsible sidebar and persists preference in localStorage', async () => {
    const user = userEvent.setup();
    renderDashboard();
    await screen.findByText('CNC Lathe 1');

    const collapseBtn = screen.getByRole('button', { name: /Collapse sidebar/i });
    await user.click(collapseBtn);

    expect(window.localStorage.getItem('plantpulse.sidebar.collapsed')).toBe('true');
    const expandBtn = screen.getByRole('button', { name: /Expand sidebar/i });
    expect(expandBtn).toBeInTheDocument();

    await user.click(expandBtn);
    expect(window.localStorage.getItem('plantpulse.sidebar.collapsed')).toBe('false');
  });

  it('renders 10 floors inside a fixed-height scrollable 2-column Floor Overview grid', async () => {
    currentFloors = Array.from({ length: 10 }, (_, idx) => ({
      id: `FL-${idx + 1}`,
      name: `Floor ${idx + 1}`,
      description: `Zone ${idx + 1}`,
      createdAt: '2026-07-23T08:00:00Z',
      totalMachines: 0,
      runningCount: 0,
      idleCount: 0,
      faultCount: 0,
    }));

    renderDashboard();
    const scrollGrid = await screen.findByTestId('floor-overview-scroll');
    expect(scrollGrid).toHaveClass('md:grid-cols-2', 'max-h-[460px]', 'overflow-y-auto', 'overflow-x-hidden');
    for (let i = 1; i <= 10; i += 1) {
      expect(within(scrollGrid).getByText(`Floor ${i}`)).toBeInTheDocument();
    }
  });

  it('paginates 25 machines with page size options, navigation, filters, and deletion fallback', async () => {
    const user = userEvent.setup();
    currentMachines = Array.from({ length: 25 }, (_, idx) => ({
      id: `M-${String(idx + 1).padStart(3, '0')}`,
      name: `Machine ${idx + 1}`,
      status: idx % 2 === 0 ? 'running' : 'idle',
      temperature: 60 + idx,
      vibration: 1.5,
      lastUpdated: '2026-07-23T09:00:00Z',
      floorId: idx < 12 ? 'FL-1' : null,
    }));

    renderDashboard();
    expect(await screen.findByTestId('pagination-summary')).toHaveTextContent(
      'Showing 1–5 of 25 machines'
    );
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeEnabled();
    expect(screen.getByText('Machine 1')).toBeInTheDocument();
    expect(screen.queryByText('Machine 6')).not.toBeInTheDocument();

    // Navigate to page 2 and then page 5
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByTestId('pagination-summary')).toHaveTextContent('Showing 6–10 of 25 machines');
    expect(screen.getByText('Machine 6')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Page 5' }));
    expect(screen.getByTestId('pagination-summary')).toHaveTextContent('Showing 21–25 of 25 machines');
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();

    // Change page size to 10 (resets to page 1)
    await user.selectOptions(screen.getByLabelText('Rows per page'), '10');
    expect(screen.getByTestId('pagination-summary')).toHaveTextContent('Showing 1–10 of 25 machines');
    expect(screen.getByText('Machine 10')).toBeInTheDocument();

    // Search for a machine on another page (Machine 25) -> resets to page 1 and displays it
    await user.type(screen.getByPlaceholderText('Search machines by name or ID...'), 'Machine 25');
    expect(screen.getByTestId('pagination-summary')).toHaveTextContent('Showing 1–1 of 1 machine');
    expect(screen.getByText('Machine 25')).toBeInTheDocument();

    // Clear search and test deleting the sole machine on the last page (6 machines, page size 5)
    await user.clear(screen.getByPlaceholderText('Search machines by name or ID...'));
    await user.selectOptions(screen.getByLabelText('Rows per page'), '5');
    await user.selectOptions(screen.getByLabelText('Filter by floor'), 'FL-1');
    expect(screen.getByTestId('pagination-summary')).toHaveTextContent('Showing 1–5 of 12 machines');

    // Go to page 3 (2 machines: M-011, M-012), delete both -> returns to page 2
    await user.click(screen.getByRole('button', { name: 'Page 3' }));
    expect(screen.getByTestId('pagination-summary')).toHaveTextContent('Showing 11–12 of 12 machines');

    await user.click(screen.getByRole('button', { name: /Delete Machine 12/i }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Delete Machine/i }));
    await waitFor(() => {
      expect(screen.getByTestId('pagination-summary')).toHaveTextContent('Showing 11–11 of 11 machines');
    });

    await user.click(screen.getByRole('button', { name: /Delete Machine 11/i }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Delete Machine/i }));
    await waitFor(() => {
      expect(screen.getByTestId('pagination-summary')).toHaveTextContent('Showing 6–10 of 10 machines');
    });
  });

  it('shows full branding subtitle tooltip on hover and hides on leave', async () => {
    const user = userEvent.setup();
    renderDashboard();
    await screen.findByText('CNC Lathe 1');

    const subtitle = screen.getAllByText('Industrial Machine Intelligence')[0];
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    await user.hover(subtitle);
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveTextContent('Industrial Machine Intelligence');

    await user.unhover(subtitle);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });
});
