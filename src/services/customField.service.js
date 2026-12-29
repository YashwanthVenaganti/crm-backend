const {
  CustomField,
  CustomFieldValue,
  Lead,
  Contact,
  Deal,
  Customer,
  Organization,
  Task,
} = require("../models");

const {
  CUSTOM_FIELD_ENTITY,
  CUSTOM_FIELD_TYPE,
} = require("../constants");

const ENTITY_MODELS = {
  [CUSTOM_FIELD_ENTITY.LEAD]: Lead,
  [CUSTOM_FIELD_ENTITY.CONTACT]: Contact,
  [CUSTOM_FIELD_ENTITY.DEAL]: Deal,
  [CUSTOM_FIELD_ENTITY.CUSTOMER]: Customer,
  [CUSTOM_FIELD_ENTITY.ORGANIZATION]: Organization,
  [CUSTOM_FIELD_ENTITY.TASK]: Task,
};

const validateEntity = async (companyId, entityType, entityId) => {
  const Model = ENTITY_MODELS[entityType];

  if (!Model) {
    throw Object.assign(new Error("Unsupported entity type"), {
      statusCode: 400,
    });
  }

  const entity = await Model.findOne({
    where: {
      id: entityId,
      companyId,
    },
  });

  if (!entity) {
    throw Object.assign(new Error("Entity record not found"), {
      statusCode: 404,
    });
  }

  return entity;
};

exports.createCustomField = async (data) => {
  if (!Object.values(CUSTOM_FIELD_ENTITY).includes(data.entityType)) {
    throw Object.assign(new Error("Invalid custom field entity type"), {
      statusCode: 400,
    });
  }

  if (!Object.values(CUSTOM_FIELD_TYPE).includes(data.fieldType)) {
    throw Object.assign(new Error("Invalid custom field type"), {
      statusCode: 400,
    });
  }

  if (
    ["dropdown", "multi_select", "radio"].includes(data.fieldType) &&
    (!Array.isArray(data.options) || data.options.length === 0)
  ) {
    throw Object.assign(
      new Error("Options are required for dropdown, multi-select and radio fields"),
      { statusCode: 400 }
    );
  }

  const existing = await CustomField.findOne({
    where: {
      companyId: data.companyId,
      entityType: data.entityType,
      fieldKey: data.fieldKey,
    },
  });

  if (existing) {
    throw Object.assign(new Error("Custom field key already exists"), {
      statusCode: 409,
    });
  }

  return CustomField.create(data);
};

exports.getCustomFields = async (companyId, entityType) => {
  const where = {
    companyId,
    isActive: true,
  };

  if (entityType) {
    if (!Object.values(CUSTOM_FIELD_ENTITY).includes(entityType)) {
      throw Object.assign(new Error("Invalid entity type"), {
        statusCode: 400,
      });
    }

    where.entityType = entityType;
  }

  return CustomField.findAll({
    where,
    order: [["displayOrder", "ASC"]],
  });
};

exports.getCustomFieldById = async (id, companyId) => {
  const field = await CustomField.findOne({
    where: { id, companyId },
  });

  if (!field) {
    throw Object.assign(new Error("Custom field not found"), {
      statusCode: 404,
    });
  }

  return field;
};

exports.updateCustomField = async (id, companyId, data) => {
  const field = await exports.getCustomFieldById(id, companyId);

  if (
    data.fieldType &&
    !Object.values(CUSTOM_FIELD_TYPE).includes(data.fieldType)
  ) {
    throw Object.assign(new Error("Invalid custom field type"), {
      statusCode: 400,
    });
  }

  if (
    data.options &&
    !Array.isArray(data.options)
  ) {
    throw Object.assign(new Error("Custom field options must be an array"), {
      statusCode: 400,
    });
  }

  await field.update(data);
  return field;
};

exports.deleteCustomField = async (id, companyId) => {
  const field = await exports.getCustomFieldById(id, companyId);

  await CustomFieldValue.destroy({
    where: { customFieldId: id },
  });

  await field.destroy();

  return { message: "Custom field deleted successfully" };
};

exports.saveCustomFieldValues = async ({
  companyId,
  entityType,
  entityId,
  values,
}) => {
  if (!Array.isArray(values)) {
    throw Object.assign(new Error("Values must be an array"), {
      statusCode: 400,
    });
  }

  await validateEntity(companyId, entityType, entityId);

  const savedValues = [];

  for (const item of values) {
    const field = await CustomField.findOne({
      where: {
        id: item.customFieldId,
        companyId,
        entityType,
        isActive: true,
      },
    });

    if (!field) {
      throw Object.assign(
        new Error(`Custom field not found: ${item.customFieldId}`),
        { statusCode: 404 }
      );
    }

    if (item.value === undefined) {
      throw Object.assign(new Error("Custom field value is required"), {
        statusCode: 400,
      });
    }

    const [record, created] = await CustomFieldValue.findOrCreate({
      where: {
        customFieldId: field.id,
        entityType,
        entityId,
      },
      defaults: {
        customFieldId: field.id,
        entityType,
        entityId,
        value: item.value,
      },
    });

    if (!created) {
      await record.update({ value: item.value });
    }

    savedValues.push(record);
  }

  return savedValues;
};

exports.getCustomFieldValues = async (
  entityType,
  entityId,
  companyId
) => {
  await validateEntity(companyId, entityType, entityId);

  return CustomFieldValue.findAll({
    where: {
      entityType,
      entityId,
    },
    include: [
      {
        model: CustomField,
        as: "customField",
        where: { companyId },
      },
    ],
  });
};