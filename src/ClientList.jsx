import { useState } from "react";
import Note from "./Note";
import StarButton from "./StarButton";
import NextContact from "./NextContact";
import SortHeader, { useClientSort } from "./ClientSort";
import DailyBanner from "./DailyBanner";
import FilterBar, { useClientFilter } from "./ClientFilter";

export default function CustomerList({ role, clients, setClients }) {
  const [searchText, setSearchText] = useState('');
  const filter=useClientFilter();
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', company: '', budget: '', });
  const sort=useClientSort();
  const [selectedIds, setSelectedIds] = useState([]);
  const [noteClientId, setNoteClientId] = useState(null);  //记录打开哪位客户的跟进本
  

  // 准备一个开关控制登记表展开和收起，再准备4个小格子记录填的客户信息
  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newBudget, setNewBudget] = useState('');
  const [newStatus, setNewStatus] = useState('potential client');

  const handleAddClient = e => {
    e.preventDefault();
    if (!newName.trim() || !newCompany.trim()) {
      alert('Please enter both client name and company.');
      return;
    }

    const newClient = {
      id: Date.now(),
      name: newName.trim(),
      company: newCompany.trim(),
      budget: newBudget.trim() || 'TBD',
      status: newStatus
    };

    //把新客户放在前面
    setClients([newClient, ...clients]);

    sort.pinNewClient(newClient.id);

    //清空输入框并收回登记表
    setNewName('');
    setNewCompany('');
    setNewBudget('');
    setNewStatus('potential client');
    setShowForm(false);
  };

  const handleDelete = id => {
    if (window.confirm('Are you sure you want to delete this client?')) {
      setClients(clients.filter(client => client.id !== id));
    }
  };

  const handleStatusChange = (id, newStatus) => {
    const today=new Date().toLocaleDateString('en-CA');
    setClients(clients.map(client =>
      client.id === id ? 
      { ...client, status: newStatus,closedDate:newStatus==='closed-won'?today:undefined } : client));
  };


  const startEdit = client => {      // 点Edit
    setEditingId(client.id);
    setEditForm({
      name: client.name,
      company: client.company,
      budget: client.budget,
    });
  };

  const saveEdit = id => {      //点Save
    setClients(clients.map(client => client.id === id ? { ...client, ...editForm } : client));
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
  }

  const filteredClients=filter.applyFilter(clients,searchText);

  const displayedClients = sort.applySort(filteredClients);

  const activeNoteClient = clients.find(c => c.id === noteClientId);

  //新增跟进记录
  const handleAddNote = text => {
    const newNote = {
      id: Date.now(),
      date: new Date().toLocaleString(),
      text
    };
    setClients(clients.map(c =>
      c.id === noteClientId ? { ...c, notes: [newNote, ...(c.notes || [])] } : c
    ));
  };

  // 删除笔记
  const handleDeleteNote = noteId => {
    setClients(clients.map(c =>
      c.id === noteClientId ? { ...c, notes: (c.notes || []).filter(n => n.id !== noteId) } : c
    ));
  };

  const handleExportCSV = () => {
    if (filteredClients.length === 0) {
      alert('当前没有可导出的客户数据。');
      return;
    }

    //准备表头
    const headers = ['Client Name', 'Client Company', 'Client Budget', 'Status'];

    //把每位客户信息搞成一行，用逗号隔开
    const rows = filteredClients.map(c => [
      `"${String(c.name).replace(/"/g, '""')}"`,
      `"${String(c.company).replace(/"/g, '""')}"`,
      `"${String(c.budget).replace(/"/g, '""')}"`,
      `"${String(c.status).replace(/"/g, '""')}"`
    ].join(','));

    //防止excel打开中文变火星文
    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');

    //打包成文件
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `clients_${new Date().toISOString().slice(0,10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getStatusStyle = status => {
    if (status === 'closed-won') return { backgroundColor: '#dcfce7', color: '#166534' };
    if (status === 'following up') return { backgroundColor: '#dbeafe', color: '#1e40af' };
    return { backgroundColor: '#f3f4f6', color: '#374151' };
  };

  return (
    <div style={{ background: '#fff', padding: '24px', borderRadius: '8px' }}>
      <DailyBanner clients={clients}/>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px', gap: '14px', flexWrap: 'wrap' }}>

        {/* 搜索框 */}
        <input
          type='text'
          placeholder="search client or company..."
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
          style={{ padding: '10px 14px', width: '240px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px' }}
        />

        {/* 绿色的add client按钮 */}
        <button
          onClick={() => setShowForm(!showForm)}
          style={{ padding: '6px 10px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold', backgroundColor: '#16a34a', color: '#fff' }}>
          {showForm ? 'Cancel' : 'Add Client'}
        </button>

        {/* 导出表格的按钮 */}
        <button onClick={handleExportCSV} style={{
          padding: '6px 10px', borderRadius: '6px', border: '1px solid #3b82f6', cursor: 'pointer',
          fontSize: '14px', fontWeight: 'bold', backgroundColor: '#eff6ff', color: '#2563eb'
        }}>
          Export CSV
        </button>

        {/* 5个状态筛选按钮 */}
        <FilterBar filter={filter} clients={clients}/>

      </div>

      {/* 插一张可以折叠的登记表 */}
      {showForm && (
        <form
          onSubmit={handleAddClient}
          style={{
            display: 'flex',
            gap: "12px",
            marginBottom: '20px',
            padding: '16px',
            backgroundColor: '#f9fafb',
            borderRadius: '8px',
            border: '1px solid #e5e7eb',
            alignItems: 'center',
            flexWrap: 'wrap'
          }}
        >

          <input
            type="text"
            placeholder="Client Name"
            value={newName}
            onChange={e => setNewName(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', flex: 1 }}
          />

          <input
            type='text'
            placeholder="Client Company"
            value={newCompany}
            onChange={e => setNewCompany(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', flex: 1 }}
          />

          <input
            type='text'
            placeholder="Client Budget"
            value={newBudget}
            onChange={e => setNewBudget(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', flex: 1 }}
          />

          <select
            value={newStatus}
            onChange={e => setNewStatus(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', backgroundColor: '#fff' }}
          >
            <option value='potential client'>potential client</option>
            <option value='following up'>following up</option>
            <option value={'closed-won'}>closed-won</option>
          </select>

          <button
            type='submit'
            style={{ padding: '8px 20px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold', backgroundColor: '#10b981', color: '#fff' }}
          >
            Save
          </button>
        </form>
      )}

      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        
        <SortHeader sort={sort}/>

        <tbody>
          {displayedClients.length > 0 ? displayedClients.map((client,index) => {
            const isEditing = editingId === client.id;
            const isLastStarred=client.isStarred&&displayedClients[index+1]&&!displayedClients[index+1].isStarred;

            return (
              <tr key={client.id} style={{ borderBottom: isLastStarred?'2px solid #f59e0b':'1px solid #d1d5db'}}>
                {/* name */}
                <td style={{ padding: '14px 12px', fontWeight: '500' }}>
                  <StarButton client={client} clients={clients} setClients={setClients}>
                    {isEditing ?<input value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} style={{ padding: '4px 8px', border: '1px solid #3b82f6', borderRadius: '4px', width: '100px' }} /> : client.name}
                  </StarButton>
                </td>


                {/* company */}
                <td style={{ padding: '14px 12px', color: '#4b5564', }}>
                  {isEditing ? <input value={editForm.company} onChange={e => setEditForm({ ...editForm, company: e.target.value })} style={{ padding: '4px 8px', border: '1px solid #3b82f6', borderRadius: '4px', width: '140px' }} /> : client.company}
                </td>

                {/* budget */}
                <td style={{ padding: '14px 12px', fontWeight: 'bold', color: '#111828' }}>
                  {isEditing ? <input value={editForm.budget} onChange={e => setEditForm({ ...editForm, budget: e.target.value })} style={{ padding: "4px 8px", border: '1px solid #3b82f6', borderRadius: '4px', width: '110px' }} /> : client.budget}
                </td>

                  {/* NextContact */}
                <td style={{padding:'14px 12px'}}><NextContact client={client} clients={clients} setClients={setClients}/></td> 

                {/* status下拉框 */}
                <td style={{ padding: '14px 12px' }}>
                  <select value={client.status} onChange={e => handleStatusChange(client.id, e.target.value)} style={{ padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold', border: 'none', cursor: 'pointer', ...getStatusStyle(client.status) }}>
                    <option value='potential client'>potential client</option>
                    <option value='following up'>following up</option>
                    <option value="closed-won">closed-won</option>
                  </select>
                </td>

                  
                

                {/*Save/Cancel button */}
                <td style={{ padding: '14px 12px' }}>
                  {isEditing ?
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => saveEdit(client.id)} style={{ padding: '4px 10px', borderRadius: '4px', border: "none", backgroundColor: '#16a34a', color: '#fff', cursor: 'pointer', fontSize: '12px' }}>
                        Save
                      </button>
                      <button onClick={cancelEdit}
                        style={{ padding: '4px 10px', borderRadius: '4px', border: '1px solid #d1d5db', backgroundColor: '#fff', color: '#4b5563', cursor: "pointer", fontSize: '12px' }}>
                        Cancel
                      </button>
                    </div>
                    :
                    <div style={{ display: 'flex', gap: '6px', }}>

                      {/* Notes button */}
                      <button onClick={() => setNoteClientId(client.id)} style={{ padding: '4px 10px', borderRadius: '4px', border: '1px solid #d1d5db', backgroundColor: '#f9fafb', color: '#374151', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>
                        Notes{(client.notes && client.notes.length > 0) ? `(${client.notes.length})` : ''}
                      </button>

                      <button onClick={() => startEdit(client)}
                        style={{ padding: '4px 10px', borderRadius: '4px', border: '1px solid #bfdbfe', backgroundColor: '#eff6ff', color: '#2563eb', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>
                        Edit
                      </button>
                      {role === 'manager' && <button onClick={() => handleDelete(client.id)} style={{ padding: '4px 10px', borderRadius: '4px', border: '1px solid #fca5a5', backgroundColor: '#fef2f2', color: '#dc2626', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>Delete</button>}
                    </div>
                  }
                </td>
              </tr>
            );
          })
            :
            <tr>
              <td colSpan='6' style={{ padding: '24px', textAlign: 'center', color: '#9ca3af' }}>
                No matching customers were found.
              </td>
            </tr>
          }
        </tbody>
      </table>

      {activeNoteClient&&<Note client={activeNoteClient} onClose={()=>setNoteClientId(null)} onAddNote={handleAddNote} onDeleteNote={handleDeleteNote}/>}

    </div>
  );
}