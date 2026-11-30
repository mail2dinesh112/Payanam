export function validateExpense(values) {
  const errors = {};

  if (!values.name || !values.name.trim()) {
    errors.name = 'Expense name is required';
  }

  const amount = Number(values.amount);

  if (values.amount === '' || values.amount === null || values.amount === undefined) {
    errors.amount = 'Amount is required';
  } else if (Number.isNaN(amount) || amount <= 0) {
    errors.amount = 'Amount must be greater than zero';
  }

  if (!values.expense_date) {
    errors.expense_date = 'Expense date is required';
  }

  if (!values.category) {
    errors.category = 'Select an expense category';
  }

  if (!values.paid_by) {
    errors.paid_by = 'Select who paid';
  }

  if (values.category === 'INDIVIDUAL' && !values.owner_id) {
    errors.owner_id = 'Select the expense owner';
  }

  if (values.category === 'FAMILY' && !values.owner_id) {
    errors.owner_id = 'Select the owning family';
  }

  if (values.category === 'COMMON') {
    if (!values.split_method) {
      errors.split_method = 'Select a splitting method';
    }

    if (!values.shares || values.shares.length === 0) {
      errors.shares = 'Select at least one beneficiary';
    }

    if (values.split_method === 'CUSTOM' && values.shares?.length) {
      let total = 0;

      values.shares.forEach((share) => {
        const shareAmount = Number(share.amount);

        if (share.amount === '' || share.amount === null || Number.isNaN(shareAmount) || shareAmount < 0) {
          errors[`share_${share.key}`] = 'Enter a valid amount';
        } else {
          total += shareAmount;
        }
      });

      if (
        !errors[`share_${values.shares[0]?.key}`] &&
        Math.abs(Number(total.toFixed(2)) - amount) > 0.001
      ) {
        errors.shares = `Custom shares must total ${amount}`;
      }
    }
  }

  return errors;
}

export function validateSettlement(values, participants) {
  const errors = {};

  const amount = Number(values.amount);

  if (values.amount === '' || values.amount === null || values.amount === undefined) {
    errors.amount = 'Amount is required';
  } else if (Number.isNaN(amount) || amount <= 0) {
    errors.amount = 'Amount must be greater than zero';
  }

  if (!values.settlement_date) {
    errors.settlement_date = 'Date is required';
  }

  if (!values.from_id) {
    errors.from_id = 'Select who paid';
  }

  if (!values.to_id) {
    errors.to_id = 'Select who receives';
  }

  if (values.from_id && values.to_id && values.from_id === values.to_id) {
    errors.to_id = 'Payer and receiver must be different';
  }

  return errors;
}

export function emptyExpenseForm() {
  return {
    name: '',
    amount: '',
    expense_date: new Date().toISOString().slice(0, 10),
    category: 'INDIVIDUAL',
    paid_by: '',
    owner_id: '',
    split_method: 'EQUAL_PERSON',
    shares: [],
    notes: '',
  };
}

export function emptySettlementForm() {
  return {
    from_id: '',
    to_id: '',
    amount: '',
    settlement_date: new Date().toISOString().slice(0, 10),
    notes: '',
  };
}
