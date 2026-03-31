'use strict';

var citiesModel = require('../../../models/cities.js');

module.exports = function (router) {
	//列表
	router.get('/', function(req, res) {
		if (req.query.Type=='c')
		{
			citiesModel.getcities(req.query.Name, function(err, result) {
				res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
			});
		}
		if (req.query.Type=='p')
		{
			citiesModel.getprovinces(req.query.Name, function(err, result) {
				res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
			});
		}
		if (req.query.Type=='s')
		{
			citiesModel.getschools(req.query.Name, function(err, result) {
				res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
			});
		}
	});
};