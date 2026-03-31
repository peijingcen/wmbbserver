'use strict';

var userModel = require('../../../models/wmbbusers.js');
var salaryModel = require('../../../models/salary.js');

module.exports = function (router) {
	//列表
	router.get('/', function(req, res) {
		salaryModel.getSalarys(function(err, result) {
			res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
		});
	});
};