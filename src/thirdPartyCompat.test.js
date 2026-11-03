/**
 * Smoke tests for third-party UI libraries under the installed React version.
 * Each test mounts a library the way the app uses it and fails on any thrown
 * error or React console error (e.g. removed APIs such as findDOMNode).
 */
import React, { useState } from 'react';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { Accordion, Badge, Button, Card, Form, InputGroup, Modal, Nav, Navbar, OverlayTrigger, Row, Tab, Tabs, Toast, Tooltip, useAccordionButton } from 'react-bootstrap';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import Datetime from 'react-datetime';
import ReactPaginate from 'react-paginate';
import CheckboxTree from 'react-checkbox-tree';
import SketchPicker from '@uiw/react-color-sketch';
import Select from 'react-select';
import ReactPhoneInput from 'react-phone-input-2';
import { Provider, connect, useSelector } from 'react-redux';
import { combineReducers, createStore, applyMiddleware } from 'redux';
import { thunk } from 'redux-thunk';
import { LocalizeProvider, localizeReducer, initialize, addTranslationForLanguage, Translate, withLocalize } from 'react-localize-redux';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Routes, Route, Link, NavLink, Navigate, useNavigate } from 'react-router-dom';
import { Grid, Table, TableHeaderRow, PagingPanel, TableFilterRow } from '@devexpress/dx-react-grid-bootstrap4';
import { PagingState, CustomPaging, FilteringState } from '@devexpress/dx-react-grid';
import { Editor } from '@tinymce/tinymce-react';
import { ComposableMap } from 'react-simple-maps';

import AccordionToggle from 'components/Accordion/AccordionToggle';
import FileInput from 'components/Form/FileInput';
import appAxios from 'utils/axios';
import PrivateRoute from 'routes/privateRoute';

// keycloak-js is ESM-only and not needed here
jest.mock('utils/keycloak', () => ({ __esModule: true, default: {} }));
const mockKeycloak = { authenticated: true, login: jest.fn(), hasRealmRole: () => false };
jest.mock('@react-keycloak/web', () => ({ useKeycloak: () => ({ keycloak: mockKeycloak }) }));

let consoleErrors;
const originalError = console.error;

beforeEach(() => {
  consoleErrors = [];
  jest.spyOn(console, 'error').mockImplementation((...args) => {
    consoleErrors.push(args.map(String).join(' '));
  });
});

afterEach(() => {
  console.error.mockRestore();
  if (consoleErrors.length) {
    originalError(consoleErrors.join('\n---\n'));
  }
  expect(consoleErrors).toEqual([]);
});

describe('react-bootstrap', () => {
  test('Modal opens and closes (transitions use no findDOMNode)', async () => {
    const Demo = () => {
      const [show, setShow] = useState(false);
      return (
        <>
          <Button onClick={() => setShow(true)}>open</Button>
          <Modal show={show} onHide={() => setShow(false)}>
            <Modal.Header closeButton><Modal.Title>Title</Modal.Title></Modal.Header>
            <Modal.Body>Body</Modal.Body>
          </Modal>
        </>
      );
    };
    render(<Demo />);
    fireEvent.click(screen.getByText('open'));
    expect(await screen.findByText('Body')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toHaveClass('modal');
    fireEvent.click(screen.getByLabelText('Close'));
    await waitFor(() => expect(screen.queryByText('Body')).not.toBeInTheDocument());
  });

  test('Button keeps its default variant (defaultProps are gone in React 19)', () => {
    render(<Button>btn</Button>);
    expect(screen.getByText('btn')).toHaveClass('btn', 'btn-primary');
  });

  test('OverlayTrigger shows a Tooltip', async () => {
    render(
      <OverlayTrigger overlay={<Tooltip id="t">tip</Tooltip>}>
        <span>hover me</span>
      </OverlayTrigger>
    );
    fireEvent.mouseOver(screen.getByText('hover me'));
    expect(await screen.findByText('tip')).toBeInTheDocument();
  });

  test('Accordion with AccordionToggle + AccordionContext', async () => {
    const Indicator = ({ eventKey }) => {
      const { activeEventKey } = React.useContext(require('react-bootstrap').AccordionContext);
      return <span>{activeEventKey === eventKey ? 'open' : 'closed'}</span>;
    };
    render(
      <Accordion>
        <Card>
          <AccordionToggle as={Card.Header} eventKey="1">Header <Indicator eventKey="1" /></AccordionToggle>
          <Accordion.Collapse eventKey="1"><Card.Body>Content</Card.Body></Accordion.Collapse>
        </Card>
      </Accordion>
    );
    expect(screen.getByText('closed')).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Header/));
    expect(await screen.findByText('open')).toBeInTheDocument();
    expect(typeof useAccordionButton).toBe('function');
  });

  test('Tabs, Nav, Navbar, Toast, Badge, InputGroup, Form', () => {
    render(
      <>
        <Navbar expand="lg" variant="dark"><Navbar.Toggle /><Navbar.Collapse><Nav><Nav.Link>link</Nav.Link></Nav></Navbar.Collapse></Navbar>
        <Tabs defaultActiveKey="a" id="tabs"><Tab eventKey="a" title="A">tab A</Tab><Tab eventKey="b" title="B">tab B</Tab></Tabs>
        <Toast show><Toast.Header>head</Toast.Header><Toast.Body>toast</Toast.Body></Toast>
        <Badge pill bg="light">badge</Badge>
        <Form>
          <Row className="gx-2">
            <Form.Group className="mb-3" controlId="f"><Form.Label>label</Form.Label>
              <InputGroup hasValidation><InputGroup.Text>/</InputGroup.Text><Form.Control isInvalid /></InputGroup>
            </Form.Group>
            <Form.Select defaultValue="1"><option value="1">one</option></Form.Select>
            <Form.Check type="checkbox" id="c" label="check" />
            <Form.Control type="file" />
          </Row>
        </Form>
      </>
    );
    expect(screen.getByText('badge')).toHaveClass('badge', 'bg-light', 'rounded-pill');
    fireEvent.click(screen.getByText('B'));
    expect(screen.getByText('tab B')).toHaveClass('active');
  });
});

test('@hello-pangea/dnd renders a droppable list', () => {
  render(
    <DragDropContext onDragEnd={() => {}}>
      <Droppable droppableId="list">
        {(provided) => (
          <div ref={provided.innerRef} {...provided.droppableProps}>
            {['a', 'b'].map((id, index) => (
              <Draggable key={id} draggableId={id} index={index}>
                {(p) => <div ref={p.innerRef} {...p.draggableProps} {...p.dragHandleProps}>item {id}</div>}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
  expect(screen.getByText('item a')).toBeInTheDocument();
});

test('react-datetime opens and closes on click outside', () => {
  render(<div><span>outside</span><Datetime inputProps={{ placeholder: 'date' }} timeFormat={false} /></div>);
  fireEvent.focus(screen.getByPlaceholderText('date'));
  fireEvent.click(screen.getByPlaceholderText('date'));
  expect(document.querySelector('.rdtOpen')).not.toBeNull();
  fireEvent.mouseDown(screen.getByText('outside'));
  fireEvent.click(screen.getByText('outside'));
  expect(document.querySelector('.rdtOpen')).toBeNull();
});

test('react-paginate, react-checkbox-tree, color sketch, react-select, phone input', () => {
  const onPage = jest.fn();
  const onColor = jest.fn();
  render(
    <>
      <ReactPaginate pageCount={5} onPageChange={onPage} containerClassName="pagination" />
      <CheckboxTree nodes={[{ value: 'n', label: 'node' }]} checked={[]} expanded={[]} onCheck={() => {}} onExpand={() => {}} />
      <SketchPicker color="#0077C8" onChange={onColor} />
      <Select options={[{ value: 1, label: 'opt' }]} aria-label="sel" />
      <ReactPhoneInput country="kh" value="" onChange={() => {}} />
    </>
  );
  fireEvent.click(screen.getByText('2'));
  expect(onPage).toHaveBeenCalledWith({ selected: 1 });
  expect(screen.getByText('node')).toBeInTheDocument();
});

test('redux 5 + thunk 3 + react-redux 9 connect/useSelector + react-localize-redux', async () => {
  const store = createStore(combineReducers({ localize: localizeReducer, count: (s = 0, a) => (a.type === 'inc' ? s + 1 : s) }), applyMiddleware(thunk));
  store.dispatch(initialize({ languages: ['en'], options: { renderToStaticMarkup, defaultLanguage: 'en' } }));
  store.dispatch(addTranslationForLanguage({ hello: 'Hello ${name}' }, 'en')); // eslint-disable-line no-template-curly-in-string
  await store.dispatch((dispatch) => Promise.resolve(dispatch({ type: 'inc' })));

  const Count = connect((s) => ({ count: s.count }))(({ count }) => <span>count {count}</span>);
  const Hook = () => <span>hook {useSelector((s) => s.count)}</span>;
  const Hoc = withLocalize(({ translate }) => <span>{translate('hello', { name: 'hoc' })}</span>);

  render(
    <Provider store={store}>
      <LocalizeProvider store={store}>
        <Count /><Hook /><Hoc /><Translate id="hello" data={{ name: 'world' }} />
      </LocalizeProvider>
    </Provider>
  );
  expect(screen.getByText('count 1')).toBeInTheDocument();
  expect(screen.getByText('hook 1')).toBeInTheDocument();
  expect(screen.getByText('Hello hoc')).toBeInTheDocument();
  expect(screen.getByText('Hello world')).toBeInTheDocument();
  act(() => { store.dispatch({ type: 'inc' }); });
  expect(screen.getByText('count 2')).toBeInTheDocument();
});

test('react-router-dom v7 navigation', () => {
  const Back = () => { const navigate = useNavigate(); return <button onClick={() => navigate(-1)}>back</button>; };
  render(
    <MemoryRouter initialEntries={['/old']}>
      <NavLink to="/" end>home</NavLink>
      <Routes>
        <Route path="/" element={<Link to="/page#tab">go</Link>} />
        <Route path="/page" element={<><span>page</span><Back /></>} />
        <Route path="/old" element={<Navigate to="/" replace />} />
        <Route path="*" element={<span>not found</span>} />
      </Routes>
    </MemoryRouter>
  );
  expect(screen.getByText('home')).toHaveClass('active');
  fireEvent.click(screen.getByText('go'));
  expect(screen.getByText('page')).toBeInTheDocument();
  expect(screen.getByText('home')).not.toHaveClass('active');
  fireEvent.click(screen.getByText('back'));
  expect(screen.getByText('go')).toBeInTheDocument();
});

test('app PrivateRoute redirects users without the route roles', () => {
  const store = createStore(combineReducers({ auth: () => ({ profile: { type: 'translator' } }) }));
  const renderAt = (path) => render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/" element={<PrivateRoute path="/" roles={['x']}><span>dashboard</span></PrivateRoute>} />
          <Route path="/setting" element={<PrivateRoute path="/setting" roles={['x']}><span>setting</span></PrivateRoute>} />
          <Route path="/service-setup" element={<PrivateRoute path="/service-setup"><span>service setup</span></PrivateRoute>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
  // /setting -> dashboard -> translators land on service setup
  const { unmount } = renderAt('/setting');
  expect(screen.getByText('service setup')).toBeInTheDocument();
  unmount();
  mockKeycloak.hasRealmRole = () => true;
  renderAt('/setting');
  expect(screen.getByText('setting')).toBeInTheDocument();
});

test('axios 1 instance keeps FormData uploads and sets JSON headers otherwise', async () => {
  const sent = [];
  const adapter = async (config) => {
    sent.push(config);
    return { data: {}, status: 200, statusText: 'OK', headers: {}, config };
  };
  const formData = new FormData();
  formData.append('file', new Blob(['x']), 'x.txt');
  await appAxios.post('/upload', formData, { adapter, headers: { 'Content-Type': 'multipart/form-data' } });
  await appAxios.post('/upload', formData, { adapter });
  await appAxios.post('/json', { a: 1 }, { adapter, headers: { country: 'kh' } });

  expect(sent[0].data).toBe(formData);
  expect(sent[1].data).toBe(formData);
  expect(sent[2].data).toBe('{"a":1}');
  expect(sent[2].headers.get('Content-Type')).toBe('application/json');
  expect(sent[2].headers.get('Accept')).toBe('application/json');
  expect(sent[2].headers.get('country')).toBe('kh');
  // axios 0.x query encoding (objects as JSON) that the backend json_decode()s
  expect(appAxios.getUri({ url: '/exercise', params: { filter: { search_value: '' }, ids: [1, 2], page: 1, empty: null } }))
    .toMatch(/\/exercise\?filter=%7B%22search_value%22:%22%22%7D&ids\[\]=1&ids\[\]=2&page=1$/);
});

test('DevExpress grid (bootstrap4) renders rows, header and paging', () => {
  render(
    <Grid rows={[{ id: 1, name: 'Alice' }]} columns={[{ name: 'name', title: 'Name' }]}>
      <PagingState currentPage={0} pageSize={10} />
      <CustomPaging totalCount={1} />
      <FilteringState />
      <Table />
      <TableHeaderRow />
      <TableFilterRow />
      <PagingPanel pageSizes={[10, 20]} />
    </Grid>
  );
  expect(screen.getByText('Alice')).toBeInTheDocument();
  expect(screen.getByText('Name')).toBeInTheDocument();
});

test('TinyMCE editor and simple-maps mount', () => {
  render(
    <>
      <Editor apiKey="test" value="<p>x</p>" init={{ height: 100 }} onEditorChange={() => {}} />
      <ComposableMap />
    </>
  );
  expect(document.querySelector('textarea, svg')).not.toBeNull();
});

test('FileInput (Form.File replacement) shows its label and invalid feedback', () => {
  const onChange = jest.fn();
  render(
    <FileInput label="Choose file" isInvalid onChange={onChange} aria-label="File">
      <Form.Control.Feedback type="invalid">required</Form.Control.Feedback>
    </FileInput>
  );
  expect(screen.getByText('Choose file')).toHaveClass('form-control', 'is-invalid');
  const input = screen.getByLabelText('File');
  expect(input).toHaveAttribute('type', 'file');
  fireEvent.change(input, { target: { files: [new File(['x'], 'a.xlsx')] } });
  expect(onChange).toHaveBeenCalled();
});

test('app CustomTable: search, filter row, column chooser, inline edit, paging', async () => {
  const { default: store } = await import('store');
  const { default: CustomTable } = await import('components/Table');
  const setSearchValue = jest.fn();
  const setFilters = jest.fn();
  const setPageSize = jest.fn();
  const setCurrentPage = jest.fn();
  render(
    <Provider store={store}>
      <LocalizeProvider store={store}>
        <CustomTable
          rows={[{ id: 1, name: 'Alice', status: 'active', action: '' }]}
          columns={[{ name: 'name', title: 'Name' }, { name: 'status', title: 'Status' }, { name: 'action', title: 'Action' }]}
          pageSize={60} setPageSize={setPageSize} currentPage={0} setCurrentPage={setCurrentPage} totalCount={1}
          setSearchValue={setSearchValue} filters={[]} setFilters={setFilters}
          showInlineEdited editingRowIds={[0]} setEditingRowIds={() => {}} commitChanges={() => {}}
        />
      </LocalizeProvider>
    </Provider>
  );
  fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'ali' } });
  expect(setSearchValue).toHaveBeenCalledWith('ali');
  fireEvent.click(screen.getByText('common.filters'));
  expect(document.querySelector('tr.filter')).not.toBeNull();
  fireEvent.click(screen.getByText('common.columns'));
  expect(await screen.findAllByText('Status')).not.toHaveLength(0);
  expect(document.querySelector('.dx-g-bs4-table-edit-cell input:not([readonly])')).not.toBeNull();
});
